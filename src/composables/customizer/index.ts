import { watchEffect } from 'vue'
import { useTheme } from 'vuetify'
import {
    buildComponentDefaults,
    COLOR_PRESETS,
    foregroundFor,
    type ThemeName
} from '@/config/customizer'
import { useCustomizerStore } from '@/store/reactivity/customizer'
import vuetify from '@/plugins/vuetify'

// What createVuetify built from the md3 blueprint and plugins/vuetify, read
// before the customizer replaces it.
const baseDefaults = vuetify.defaults.value as Record<
    string,
    Record<string, unknown>
>

/**
 * Applies the customizer settings to the running app: colors and the heading
 * font through Vuetify's theme, component looks through Vuetify's global
 * defaults. Call once, from the root view.
 */
export function useApplyCustomizer() {
    const store = useCustomizerStore()
    const theme = useTheme()

    // Read once, so that clearing a custom color restores the theme's own value.
    const baseColors = (['light', 'dark'] as ThemeName[]).reduce(
        (colors, name) => {
            colors[name] = { ...theme.themes.value[name].colors } as Record<
                string,
                string
            >
            return colors
        },
        {} as Record<ThemeName, Record<string, string>>
    )

    watchEffect(() => {
        const preset =
            COLOR_PRESETS.find(({ id }) => id === store.settings.preset) ??
            COLOR_PRESETS[0]

        for (const name of ['light', 'dark'] as ThemeName[]) {
            const changed = { ...preset[name], ...store.settings.colors[name] }
            const colors: Record<string, string> = {
                ...baseColors[name],
                ...changed
            }
            for (const [key, color] of Object.entries(changed)) {
                colors[`on-${key}`] = foregroundFor(color)
            }
            Object.assign(theme.themes.value[name].colors, colors)
            theme.themes.value[name].variables['font-heading'] =
                `'${store.settings.headingFont}', 'DM Sans', sans-serif`
        }
    })

    // Vuetify's type scale is in rem, so this resizes all text together.
    watchEffect(() => {
        document.documentElement.style.fontSize = `${store.settings.fontSize}px`
    })

    // A `class` default would be dropped by any button with its own class,
    // so text case is a CSS rule keyed off this attribute (styles/index.scss).
    watchEffect(() => {
        document.documentElement.dataset.buttonCase =
            store.settings.buttonTextCase
    })

    // Phone browsers tint their toolbar with this.
    const themeColorMeta =
        document.querySelector<HTMLMetaElement>('meta[name="theme-color"]') ??
        document.head.appendChild(
            Object.assign(document.createElement('meta'), {
                name: 'theme-color'
            })
        )
    watchEffect(() => {
        themeColorMeta.content = String(
            theme.themes.value[store.resolvedTheme].colors.background
        )
    })

    // Global rather than a <v-defaults-provider>: menus and dialogs reset
    // their content to the global defaults, so a provider never reached the
    // date picker, confirm dialogs or anything else inside them.
    watchEffect(() => {
        const custom = buildComponentDefaults(store.settings)
        const merged: Record<string, Record<string, unknown>> = {}
        for (const name of new Set([
            ...Object.keys(baseDefaults),
            ...Object.keys(custom)
        ])) {
            merged[name] = {
                ...baseDefaults[name],
                ...(custom[name] as Record<string, unknown>)
            }
        }
        vuetify.defaults.value = merged
    })
}
