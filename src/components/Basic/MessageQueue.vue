<template>
  <VqSnackbarQueue
    @remove="removeMessage"
    :items="items"
  ></VqSnackbarQueue>
</template>
<script lang="ts">
import { defineComponent, computed } from 'vue'
import VqSnackbarQueue from './VqSnackbarQueue.vue'
import { useMessageStore } from '@/store/reactivity/message'
export default defineComponent({
  name: 'MessageQueue',
  components: {
    VqSnackbarQueue
  },
  setup() {
    const messageStore = useMessageStore()

    return {
      items: computed(() => messageStore.items),
      removeMessage: (id: number) => messageStore.removeMessage(id)
    }
  }
})
</script>
