<template>
  <VSnackbar
    class="snackbar-queue"
    v-for="(item, i) in items"
    @update:model-value="removeItem(item.id)"
    :key="item.id"
    :model-value="i === 0"
    :timeout="item.color === 'error' ? Math.max(errorTimeout, duration) : duration"
    :color="item.color"
    :variant="customizer.settings.notificationVariant"
    :absolute="absolute"
    :location="customizer.settings.notificationPosition"
    rounded="lg"
    :vertical="vertical"
    :close-on-back="false"
    transition="scale-transition"
  >
    <template #default>
      <div class="d-flex align-center ga-3">
        <v-icon :icon="icons[item.color]" />
        <span>{{ item.message }}</span>
      </div>
    </template>

    <template #actions>
      <!-- `inherit` follows the snackbar text instead of the primary default. -->
      <v-btn color="inherit" variant="text" @click="removeItem(item.id)">
        {{ items.length > 1 ? `Next (${items.length - 1})` : 'Close' }}
      </v-btn>
    </template>
  </VSnackbar>
</template>

<script lang="ts">
import { computed, defineComponent, PropType } from 'vue'
import {
  mdiAlertCircleOutline,
  mdiAlertOutline,
  mdiCheckCircleOutline
} from '@mdi/js'
import { VSnackbar } from 'vuetify/components'
import type { MessageItem } from '@/store/reactivity/message'
import { useCustomizerStore } from '@/store/reactivity/customizer'

export default defineComponent({
  name: 'VqSnackbarQueue',
  emits: ['remove'],
  components: {
    VSnackbar
  },
  props: {
    items: {
      type: Array as PropType<MessageItem[]>,
      required: true
    },
    /** Overrides the customizer's notification duration when set. */
    timeout: {
      type: Number,
      default: undefined
    },
    // Errors stay longer: they usually need reading and acting on.
    errorTimeout: {
      type: Number,
      default: 6000
    },
    color: {
      type: String,
      default: 'success'
    },
    absolute: {
      type: Boolean,
      default: false
    },
    vertical: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const removeItem = (id: number) => {
      emit('remove', id)
    }

    const icons: Record<string, string> = {
      success: mdiCheckCircleOutline,
      warning: mdiAlertOutline,
      error: mdiAlertCircleOutline
    }

    // Position, duration and style come from the customizer.
    const customizer = useCustomizerStore()
    const duration = computed(
      () => props.timeout ?? customizer.settings.notificationDuration
    )

    return { removeItem, icons, customizer, duration }
  }
})
</script>
<style scoped>
/* V4: multi-line content — previously handled by :multi-line prop */
.snackbar-queue :deep(.v-snackbar__content) {
  white-space: pre-wrap;
}
</style>
