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

      <div class="pa-4 pb-2">
        <p class="text-body-small font-weight-medium mb-2">Live preview</p>
        <LivePreview />
      </div>

      <v-expansion-panels
        v-model="openPanels"
        multiple
        flat
        variant="accordion"
        bg-color="rgba(0, 0, 0, 0)"
      >
        <v-expansion-panel value="theme" title="Theme">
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

        <v-expansion-panel value="colors">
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

        <v-expansion-panel value="layout" title="Layout">
          <v-expansion-panel-text>
            <OptionChips
              v-for="group in layoutGroups"
              :key="group.key"
              :label="group.label"
              :model-value="settings[group.key]"
              :options="group.options"
              @update:model-value="set(group.key, $event)"
            />
            <v-switch
              :model-value="settings.sidebarFloating"
              label="Floating sidebar (no edge line)"
              color="primary"
              density="compact"
              hide-details
              @update:model-value="set('sidebarFloating', !!$event)"
            />
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel value="variants" title="Variants">
          <v-expansion-panel-text>
            <OptionChips
              v-for="group in variantGroups"
              :key="group.key"
              :label="group.label"
              :model-value="settings[group.key]"
              :options="group.options"
              @update:model-value="set(group.key, $event)"
            />
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel value="components" title="Components">
          <v-expansion-panel-text>
            <OptionChips
              v-for="group in componentGroups"
              :key="group.key"
              :label="group.label"
              :model-value="settings[group.key]"
              :options="group.options"
              @update:model-value="set(group.key, $event)"
            />
            <v-switch
              v-for="toggle in componentToggles"
              :key="toggle.key"
              :model-value="settings[toggle.key]"
              :label="toggle.label"
              color="primary"
              density="compact"
              hide-details
              @update:model-value="set(toggle.key, !!$event)"
            />
          </v-expansion-panel-text>
        </v-expansion-panel>

        <v-expansion-panel value="appearance" title="Appearance">
          <v-expansion-panel-text>
            <p class="text-body-small font-weight-medium">Corner radius</p>
            <v-slider
              :model-value="settings.radius"
              :min="0"
              :max="RADIUS_LEVELS - 1"
              :step="1"
              show-ticks="always"
              color="primary"
              aria-label="Corner radius"
              hide-details
              class="mb-3"
              @update:model-value="set('radius', $event)"
            />
            <p class="text-body-small font-weight-medium">Card shadow</p>
            <v-slider
              :model-value="settings.elevation"
              :min="0"
              :max="4"
              :step="1"
              show-ticks="always"
              color="primary"
              aria-label="Card shadow"
              hide-details
              class="mb-3"
              @update:model-value="set('elevation', $event)"
            />
            <p class="text-body-small font-weight-medium">
              Font size ({{ settings.fontSize }}px)
            </p>
            <v-slider
              :model-value="settings.fontSize"
              :min="FONT_SIZES[0]"
              :max="FONT_SIZES[FONT_SIZES.length - 1]"
              :step="1"
              show-ticks="always"
              color="primary"
              aria-label="Font size"
              hide-details
              class="mb-3"
              @update:model-value="set('fontSize', $event as CustomizerSettings['fontSize'])"
            />
            <OptionChips
              v-for="group in appearanceGroups"
              :key="group.key"
              :label="group.label"
              :model-value="settings[group.key]"
              :options="group.options"
              @update:model-value="set(group.key, $event)"
            />
            <v-switch
              :model-value="settings.cardBorder"
              label="Card borders"
              color="primary"
              density="compact"
              hide-details
              @update:model-value="set('cardBorder', !!$event)"
            />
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
import { mdiCheck, mdiClose, mdiEyeOutline, mdiRestore } from '@mdi/js'
import {
  COLOR_PRESETS as presets,
  DEFAULT_SETTINGS,
  CONTENT_WIDTHS,
  DENSITIES,
  FIELD_VARIANTS,
  FONT_SIZES,
  HEADER_MODES,
  HEADING_FONTS,
  NAV_LAYOUTS,
  RADIUS_LEVELS,
  SELECTION_COLORS,
  SIDEBAR_MODES,
  SIDEBAR_POSITIONS,
  SIDEBAR_STYLES,
  SPACINGS,
  TABLE_STRIPES,
  THEME_COLORS as colorNames,
  VARIANTS,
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

const store = useCustomizerStore()
const theme = useTheme()
const { mobile } = useDisplay()

const settings = computed(() => store.settings)
const openPanels = ref(['theme'])

const set = <K extends keyof CustomizerSettings>(
  key: K,
  value: CustomizerSettings[K]
) => store.update(key, value)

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

// The undo offer is only for the reset just made.
watch(
  () => store.panelOpen,
  (open) => !open && store.forgetReset()
)

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({
    value,
    title: capitalize(value).replace('-', ' ')
  }))

const variants = toOptions(VARIANTS)
const densities = toOptions(DENSITIES)

// The string keys below hold a fixed list of choices, so their templates can
// loop over them. `as const` keeps each key tied to its setting.
const layoutGroups = [
  { key: 'navLayout', label: 'Navigation', options: toOptions(NAV_LAYOUTS) },
  { key: 'sidebarMode', label: 'Sidebar', options: toOptions(SIDEBAR_MODES) },
  { key: 'sidebarPosition', label: 'Sidebar position', options: toOptions(SIDEBAR_POSITIONS) },
  { key: 'sidebarStyle', label: 'Sidebar style', options: toOptions(SIDEBAR_STYLES) },
  { key: 'header', label: 'Header', options: toOptions(HEADER_MODES) },
  { key: 'contentWidth', label: 'Content width', options: toOptions(CONTENT_WIDTHS) }
] as const

const variantGroups = [
  { key: 'buttonVariant', label: 'Buttons', options: variants },
  { key: 'cardVariant', label: 'Cards', options: variants },
  { key: 'fieldVariant', label: 'Text fields', options: toOptions(FIELD_VARIANTS) },
  {
    key: 'selectVariant',
    label: 'Select and autocomplete',
    options: toOptions(['inherit', ...FIELD_VARIANTS]).map((option) =>
      option.value === 'inherit' ? { ...option, title: 'Same as text fields' } : option
    )
  },
  { key: 'chipVariant', label: 'Chips', options: variants },
  { key: 'alertVariant', label: 'Alerts', options: variants }
] as const

const componentGroups = [
  {
    key: 'selectionColor',
    label: 'Checkbox, radio and switch color',
    options: toOptions(SELECTION_COLORS)
  },
  { key: 'listDensity', label: 'List density', options: densities },
  { key: 'tableDensity', label: 'Table density', options: densities },
  { key: 'tableStripes', label: 'Table stripes', options: toOptions(TABLE_STRIPES) }
] as const

const componentToggles = [
  { key: 'tableHover', label: 'Highlight table rows on hover' },
  { key: 'switchInset', label: 'Inset switches' },
  { key: 'badgeBordered', label: 'Bordered badges' },
  { key: 'menuAnimated', label: 'Animate menus' },
  { key: 'dialogScrim', label: 'Dim page behind dialogs' }
] as const

const appearanceGroups = [
  { key: 'density', label: 'Density', options: densities },
  { key: 'spacing', label: 'Page spacing', options: toOptions(SPACINGS) },
  {
    key: 'headingFont',
    label: 'Heading font',
    options: HEADING_FONTS.map((font) => ({ title: font, value: font }))
  }
] as const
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
</style>
