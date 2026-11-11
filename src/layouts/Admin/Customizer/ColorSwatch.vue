<template>
  <v-menu v-model="open" :close-on-content-click="false" location="start">
    <template #activator="{ props: activator }">
      <v-list-item
        v-bind="activator"
        class="px-1"
        rounded="lg"
        :aria-label="`Change ${label} color, currently ${color}${custom ? ', custom' : ''}`"
      >
        <template #prepend>
          <v-avatar :color="color" size="28" class="border me-3" />
        </template>
        <v-list-item-title class="d-flex align-center ga-1">
          {{ label }}
          <v-icon
            v-if="lowContrast"
            :icon="mdiAlertOutline"
            color="warning"
            size="16"
            :aria-label="`Low contrast: ${ratio.toFixed(1)} to 1 on the page background`"
          />
        </v-list-item-title>
        <template #append>
          <code class="text-body-small text-medium-emphasis">{{ color }}</code>
          <v-btn
            v-if="custom"
            :icon="mdiRestore"
            variant="text"
            size="x-small"
            class="ms-1"
            :aria-label="`Reset ${label} to the color theme's own`"
            @click.stop="$emit('reset')"
          />
        </template>
      </v-list-item>
    </template>
    <v-card class="pa-0" width="300">
      <v-color-picker
        :model-value="color"
        mode="hex"
        :modes="['hex']"
        :swatches="swatches"
        show-swatches
        hide-inputs
        elevation="0"
        @update:model-value="change(String($event))"
      />
      <div class="d-flex align-center ga-2 px-3 pb-3">
        <v-text-field
          v-model="hex"
          label="Hex"
          density="compact"
          variant="outlined"
          maxlength="7"
          :clearable="false"
          :error="!validHex"
          hide-details
          spellcheck="false"
          @keydown.enter="commitHex"
          @blur="commitHex"
        />
        <v-btn
          v-if="custom"
          variant="text"
          size="small"
          :prepend-icon="mdiRestore"
          @click="$emit('reset')"
        >
          Reset
        </v-btn>
      </div>
      <p
        class="text-body-small px-3 pb-3"
        :class="lowContrast ? 'text-warning' : 'text-medium-emphasis'"
      >
        Contrast on the page: {{ ratio.toFixed(1) }}:1
        <template v-if="lowContrast">
          — hard to read as text or a button outline.
        </template>
      </p>
    </v-card>
  </v-menu>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { useThrottleFn } from '@vueuse/core'
import { mdiAlertOutline, mdiRestore } from '@mdi/js'
import { contrastRatio, isHex } from '@/config/customizer'

const props = defineProps<{
  label: string
  color: string
  /** The page background the color sits on, to check contrast. */
  background: string
  custom: boolean
}>()
const emit = defineEmits<{ change: [color: string]; reset: [] }>()

const open = ref(false)

// Each change rebuilds the theme's stylesheet, which a drag would do constantly.
const change = useThrottleFn((color: string) => emit('change', color), 80, true)

const hex = ref(props.color)
watch(
  () => props.color,
  (color) => (hex.value = color)
)
const normalized = computed(() => {
  const value = hex.value.trim()
  return (value.startsWith('#') ? value : `#${value}`).toUpperCase()
})
const validHex = computed(() => isHex(normalized.value))
const commitHex = () => {
  if (validHex.value && normalized.value !== props.color.toUpperCase())
    emit('change', normalized.value)
  else if (!validHex.value) hex.value = props.color
}

// 3:1 is the WCAG minimum for buttons, borders and large text.
const ratio = computed(() =>
  isHex(props.color) && isHex(props.background)
    ? contrastRatio(props.color, props.background)
    : 21
)
const lowContrast = computed(() => ratio.value < 3)

// One column per hue family; five fit the picker's width.
const swatches = [
  ['#14633F', '#15803D', '#C8F13A'],
  ['#0B5CAD', '#1D4ED8', '#38BDF8'],
  ['#5B3FD6', '#A78BFA', '#F0ABFC'],
  ['#B4400F', '#FB923C', '#FCD34D'],
  ['#C62828', '#1F2937', '#6B7280']
]
</script>
