import { computed, nextTick, ref } from 'vue'
import { defineStore } from 'pinia'
import {
    useEventListener,
    usePreferredDark,
    usePreferredReducedMotion,
    watchDebounced
} from '@vueuse/core'
import {
    cloneDefaults,
    DEFAULT_SETTINGS,
    sanitizeSettings,
    type CustomizerSettings,
    type ThemeColor,
    type ThemeMode,
    type ThemeName
} from '@/config/customizer'

const STORAGE_KEY = 'app_customizer'
// The theme toggle saved its choice here before the customizer existed.
const LEGACY_THEME_KEY = 'app_theme'
const STORAGE_VERSION = 1

const loadSettings = (): CustomizerSettings => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) return sanitizeSettings(JSON.parse(stored)?.settings)
        return sanitizeSettings({
            mode: localStorage.getItem(LEGACY_THEME_KEY)
        })
    } catch {
        // Blocked storage or broken JSON: start from the defaults.
        return cloneDefaults()
    }
}

const saveSettings = (settings: CustomizerSettings) => {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ version: STORAGE_VERSION, settings })
        )
    } catch {
        // Storage can be blocked; the choices then last for this visit.
    }
}

export const useCustomizerStore = defineStore('customizer', () => {
    const settings = ref(loadSettings())
    const panelOpen = ref(false)
    const prefersDark = usePreferredDark()
    const reducedMotion = usePreferredReducedMotion()

    const resolvedTheme = computed<ThemeName>(() => {
        if (settings.value.mode === 'system') {
            return prefersDark.value ? 'dark' : 'light'
        }
        return settings.value.mode
    })

    // Dragging the color picker changes settings many times a second.
    watchDebounced(settings, saveSettings, { deep: true, debounce: 200 })

    // Keep other open tabs in step. Writing the same value back fires no
    // event, so the tabs don't echo each other.
    useEventListener(window, 'storage', (event) => {
        if (event.key !== STORAGE_KEY || event.newValue === null) return
        try {
            settings.value = sanitizeSettings(
                JSON.parse(event.newValue)?.settings
            )
        } catch {
            // Another tab wrote something unreadable; keep what we have.
        }
    })

    const update = <K extends keyof CustomizerSettings>(
        key: K,
        value: CustomizerSettings[K]
    ) => {
        settings.value[key] = value
    }

    /** Changes the mode, cross-fading the page where the browser can. */
    const setMode = (mode: ThemeMode) => {
        if (mode === settings.value.mode) return
        const apply = () => {
            settings.value.mode = mode
            return nextTick()
        }
        if (
            reducedMotion.value === 'reduce' ||
            !('startViewTransition' in document)
        ) {
            void apply()
            return
        }
        document.startViewTransition(apply)
    }

    const toggleMode = () =>
        setMode(resolvedTheme.value === 'light' ? 'dark' : 'light')

    /** Sets a custom color for one theme, the one on screen by default. */
    const setColor = (
        name: ThemeColor,
        color: string,
        themeName: ThemeName = resolvedTheme.value
    ) => {
        settings.value.colors[themeName][name] = color.slice(0, 7)
    }

    /** Removes a custom color, going back to the color theme's own. */
    const clearColor = (
        name: ThemeColor,
        themeName: ThemeName = resolvedTheme.value
    ) => {
        delete settings.value.colors[themeName][name]
    }

    const clearColors = (themeName?: ThemeName) => {
        if (themeName) settings.value.colors[themeName] = {}
        else settings.value.colors = { light: {}, dark: {} }
    }

    const customColorCount = computed(
        () =>
            Object.keys(settings.value.colors.light).length +
            Object.keys(settings.value.colors.dark).length
    )

    const applyPreset = (id: string) => {
        settings.value.preset = id
        clearColors()
    }

    /** Puts the given settings back to their defaults. */
    const resetKeys = (keys: (keyof CustomizerSettings)[]) => {
        const defaults = cloneDefaults()
        for (const key of keys) update(key, defaults[key])
    }

    /** Mode, color theme and custom colors back to their defaults. */
    const resetTheme = () => {
        setMode(DEFAULT_SETTINGS.mode)
        applyPreset(DEFAULT_SETTINGS.preset)
    }

    // Kept so a reset can be undone.
    let beforeReset: CustomizerSettings | undefined
    const canUndoReset = ref(false)

    const reset = () => {
        beforeReset = JSON.parse(JSON.stringify(settings.value))
        settings.value = cloneDefaults()
        canUndoReset.value = true
    }

    const undoReset = () => {
        if (beforeReset) settings.value = beforeReset
        beforeReset = undefined
        canUndoReset.value = false
    }

    const forgetReset = () => {
        beforeReset = undefined
        canUndoReset.value = false
    }

    return {
        settings,
        panelOpen,
        resolvedTheme,
        customColorCount,
        canUndoReset,
        update,
        setMode,
        toggleMode,
        setColor,
        clearColor,
        clearColors,
        applyPreset,
        resetKeys,
        resetTheme,
        reset,
        undoReset,
        forgetReset
    }
})
