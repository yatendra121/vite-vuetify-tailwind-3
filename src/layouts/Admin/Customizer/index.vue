<template>
  <v-navigation-drawer
    v-model="store.panelOpen"
    location="right"
    temporary
    :scrim="false"
    :width="mobile ? 320 : 360"
    :inert="!store.panelOpen"
    aria-label="Customize appearance"
  >
    <template v-if="store.panelOpen">
      <div class="d-flex align-center justify-space-between pa-4">
        <div>
          <h2 class="text-title-medium font-weight-bold">Customize</h2>
          <p class="text-body-small text-medium-emphasis">
            Changes apply instantly and are saved in this browser.
          </p>
        </div>
        <v-btn
          :icon="mdiClose"
          variant="text"
          size="small"
          aria-label="Close customizer"
          @click="store.panelOpen = false"
        />
      </div>
      <v-divider />

      <div class="px-4 pt-3">
        <v-text-field
          v-model="search"
          :prepend-inner-icon="mdiMagnify"
          placeholder="Search settings"
          aria-label="Search settings"
          variant="outlined"
          density="compact"
          rounded="lg"
          clearable
          single-line
          hide-details
        />
      </div>

      <div v-show="!query" class="pa-4 pb-2">
        <p class="text-body-small font-weight-medium mb-2">Live preview</p>
        <LivePreview />
      </div>

      <p
        v-if="query && !anyMatch"
        class="text-body-medium text-medium-emphasis pa-4"
        role="status"
      >
        No settings match “{{ search }}”.
      </p>

      <v-expansion-panels
        :model-value="query ? shownPanels : openPanels"
        @update:model-value="!query && (openPanels = $event as string[])"
        multiple
        flat
        variant="accordion"
        bg-color="rgba(0, 0, 0, 0)"
      >
        <v-expansion-panel v-if="showTheme" value="theme">
          <v-expansion-panel-title>
            Theme
            <span v-if="!themeIsDefault" class="changed-dot" aria-label="(changed)" />
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <p class="text-body-small font-weight-medium mb-1">Mode</p>
            <v-btn-toggle
              :model-value="settings.mode"
              mandatory
              divided
              border
              rounded="lg"
              density="comfortable"
              color="primary"
              class="d-flex mb-1"
              aria-label="Mode"
              @update:model-value="store.setMode($event)"
            >
              <v-btn
                v-for="option in modeOptions"
                :key="option.value"
                :value="option.value"
                :prepend-icon="option.icon"
                class="flex-1-1 text-none"
              >
                {{ option.title }}
              </v-btn>
            </v-btn-toggle>
            <p class="text-body-small text-medium-emphasis mb-4">
              <template v-if="settings.mode === 'system'">
                Following your device, now {{ store.resolvedTheme }}.
              </template>
              <template v-else>Always {{ settings.mode }}.</template>
            </p>

            <p class="text-body-small font-weight-medium mb-2">Color theme</p>
            <div class="preset-grid mb-2">
              <v-btn
                v-for="preset in presets"
                :key="preset.id"
                :variant="settings.preset === preset.id ? 'tonal' : 'text'"
                :color="settings.preset === preset.id ? 'primary' : 'on-surface'"
                rounded="lg"
                height="auto"
                min-width="0"
                class="pa-2 text-none border"
                :class="settings.preset === preset.id ? 'border-primary border-opacity-100' : 'border-opacity-25'"
                :aria-pressed="settings.preset === preset.id"
                :aria-label="`${preset.name} color theme`"
                @click="store.applyPreset(preset.id)"
              >
                <div class="d-flex flex-column align-center ga-1">
                  <div class="preset-dots" aria-hidden="true">
                    <span
                      v-for="key in previewKeys"
                      :key="key"
                      :style="{ background: preset[store.resolvedTheme][key] }"
                    />
                  </div>
                  <span class="text-body-small d-flex align-center ga-1">
                    <v-icon
                      v-if="settings.preset === preset.id"
                      :icon="mdiCheck"
                      size="14"
                    />
                    {{ preset.name }}
                  </span>
                </div>
              </v-btn>
            </div>
            <p
              v-if="store.customColorCount"
              class="text-body-small text-medium-emphasis mb-2"
            >
              Picking a color theme replaces your
              {{ store.customColorCount }} custom
              {{ store.customColorCount === 1 ? 'color' : 'colors' }}.
            </p>
            <v-btn
              variant="text"
              size="small"
              :prepend-icon="mdiRestore"
              :disabled="themeIsDefault"
              class="px-1"
              @click="store.resetTheme()"
            >
              Reset theme
            </v-btn>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel v-if="showColors" value="colors">
          <v-expansion-panel-title>
            Colors
            <v-chip
              v-if="store.customColorCount"
              size="x-small"
              variant="tonal"
              color="primary"
              class="ms-2"
            >
              {{ store.customColorCount }} custom
            </v-chip>
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <p class="text-body-small text-medium-emphasis mb-2">
              Each mode keeps its own colors.
            </p>
            <v-btn-toggle
              v-model="editTheme"
              mandatory
              divided
              border
              rounded="lg"
              density="compact"
              color="primary"
              class="d-flex mb-2"
              aria-label="Colors for"
            >
              <v-btn
                v-for="name in themeNames"
                :key="name"
                :value="name"
                class="flex-1-1 text-none"
              >
                {{ capitalize(name) }} mode
                <v-icon
                  v-if="name === store.resolvedTheme"
                  :icon="mdiEyeOutline"
                  size="14"
                  class="ms-1"
                  aria-label="(on screen)"
                />
              </v-btn>
            </v-btn-toggle>
            <p
              v-if="editTheme !== store.resolvedTheme"
              class="text-body-small text-medium-emphasis mb-2"
            >
              You're editing {{ editTheme }} mode, so the page won't change
              until you switch to it.
            </p>
            <v-list class="pa-0" density="compact" bg-color="rgba(0, 0, 0, 0)">
              <ColorSwatch
                v-for="name in colorNames"
                :key="name"
                :label="capitalize(name)"
                :color="currentColor(name)"
                :background="String(theme.themes.value[editTheme].colors.background)"
                :custom="name in settings.colors[editTheme]"
                @change="store.setColor(name, $event, editTheme)"
                @reset="store.clearColor(name, editTheme)"
              />
            </v-list>
            <v-btn
              variant="text"
              size="small"
              :prepend-icon="mdiRestore"
              :disabled="!Object.keys(settings.colors[editTheme]).length"
              class="px-1 mt-1"
              @click="store.clearColors(editTheme)"
            >
              Reset {{ editTheme }} colors
            </v-btn>
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel
          v-for="section in shownSections"
          :key="section.id"
          :value="section.id"
        >
          <v-expansion-panel-title>
            {{ section.title }}
            <span
              v-if="changedSections.has(section.id)"
              class="changed-dot"
              aria-label="(changed)"
            />
          </v-expansion-panel-title>
          <v-expansion-panel-text>
            <template v-for="control in section.controls" :key="control.key">
              <OptionChips
                v-if="control.type === 'chips'"
                :label="control.label"
                :model-value="settings[control.key]"
                :options="control.options"
                @update:model-value="set(control.key, $event)"
              />
              <v-switch
                v-else-if="control.type === 'switch'"
                :model-value="settings[control.key]"
                :label="control.label"
                color="primary"
                density="compact"
                hide-details
                @update:model-value="set(control.key, !!$event)"
              />
              <template v-else>
                <p class="text-body-small font-weight-medium">
                  {{ control.label }}
                  <template v-if="control.key === 'fontSize'">
                    ({{ settings.fontSize }}px)
                  </template>
                </p>
                <v-slider
                  :model-value="Number(settings[control.key])"
                  :min="control.min"
                  :max="control.max"
                  :step="1"
                  show-ticks="always"
                  color="primary"
                  :aria-label="control.label"
                  hide-details
                  class="mb-3"
                  @update:model-value="set(control.key, $event)"
                />
              </template>
            </template>
            <v-btn
              variant="text"
              size="small"
              :prepend-icon="mdiRestore"
              :disabled="!changedSections.has(section.id)"
              class="px-1 mt-2"
              @click="store.resetKeys(section.controls.map(({ key }) => key))"
            >
              Reset {{ section.title.toLowerCase() }}
            </v-btn>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
    </template>

    <template #append>
      <v-divider />
      <div class="pa-4">
        <div
          v-if="store.canUndoReset"
          class="d-flex align-center justify-space-between ga-2"
          role="status"
        >
          <span class="text-body-medium">All settings reset.</span>
          <v-btn variant="tonal" color="primary" @click="store.undoReset()">
            Undo
          </v-btn>
        </div>
        <v-btn
          v-else
          block
          variant="tonal"
          color="primary"
          :prepend-icon="mdiRestore"
          @click="store.reset()"
        >
          Reset all to defaults
        </v-btn>
      </div>
    </template>
  </v-navigation-drawer>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useDisplay, useTheme } from 'vuetify'
import {
  mdiCheck,
  mdiClose,
  mdiEyeOutline,
  mdiMagnify,
  mdiRestore
} from '@mdi/js'
import {
  COLOR_PRESETS as presets,
  DEFAULT_SETTINGS,
  THEME_COLORS as colorNames,
  type CustomizerSettings,
  type ThemeColor,
  type ThemeName
} from '@/config/customizer'
import { capitalize } from '@/composables/string'
import { useCustomizerStore } from '@/store/reactivity/customizer'
import ColorSwatch from './ColorSwatch.vue'
import LivePreview from './LivePreview.vue'
import OptionChips from './OptionChips.vue'
import { MODE_OPTIONS as modeOptions } from './modes'
import { controlMatches, matches, SECTIONS } from './sections'

const store = useCustomizerStore()
const theme = useTheme()
const { mobile } = useDisplay()

const settings = computed(() => store.settings)
const openPanels = ref<string[]>(['theme'])

// Controls take any setting, so the value's type is checked by the store's
// sanitizing on load rather than here.
const set = (key: keyof CustomizerSettings, value: unknown) =>
  store.update(key, value as never)

const themeNames: ThemeName[] = ['light', 'dark']
const previewKeys = ['primary', 'accent', 'ink'] as const

// Edit the theme on screen unless the user picks the other one.
const editTheme = ref<ThemeName>(store.resolvedTheme)
watch(
  () => store.resolvedTheme,
  (value) => (editTheme.value = value)
)

const currentColor = (name: ThemeColor) =>
  String(theme.themes.value[editTheme.value].colors[name])

const themeIsDefault = computed(
  () =>
    settings.value.mode === DEFAULT_SETTINGS.mode &&
    settings.value.preset === DEFAULT_SETTINGS.preset &&
    !store.customColorCount
)

const changedSections = computed(
  () =>
    new Set(
      SECTIONS.filter(({ controls }) =>
        controls.some(({ key }) => settings.value[key] !== DEFAULT_SETTINGS[key])
      ).map(({ id }) => id)
    )
)

// Search: show only the sections and controls that match, all opened.
const search = ref<string | null>('')
const query = computed(() => (search.value ?? '').trim().toLowerCase())

const showTheme = computed(
  () =>
    !query.value ||
    matches(query.value, 'theme mode light dark system color preset', ...presets.map(({ name }) => name))
)
const showColors = computed(
  () =>
    !query.value ||
    matches(query.value, 'colors hex contrast', ...colorNames)
)

const shownSections = computed(() =>
  query.value
    ? SECTIONS.map((section) => ({
        ...section,
        controls: matches(query.value, section.title)
          ? section.controls
          : section.controls.filter((control) =>
              controlMatches(query.value, control)
            )
      })).filter(({ controls }) => controls.length)
    : SECTIONS
)

const shownPanels = computed(() => [
  ...(showTheme.value ? ['theme'] : []),
  ...(showColors.value ? ['colors'] : []),
  ...shownSections.value.map(({ id }) => id)
])
const anyMatch = computed(() => shownPanels.value.length > 0)

// The undo offer is only for the reset just made.
watch(
  () => store.panelOpen,
  (open) => !open && store.forgetReset()
)
</script>

<style scoped>
.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(88px, 1fr));
  gap: 6px;
}

.preset-dots {
  display: flex;
}

.preset-dots span {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 2px solid rgb(var(--v-theme-surface));
  /* Keeps the dark ink dot visible on a dark panel. */
  box-shadow: inset 0 0 0 1px rgba(var(--v-border-color), 0.25);
}

.preset-dots span + span {
  margin-inline-start: -8px;
}

.changed-dot {
  width: 8px;
  height: 8px;
  margin-inline-start: 8px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
}
</style>
