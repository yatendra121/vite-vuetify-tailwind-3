import { useAppStore } from '@/store/reactivity/app'
import { syncRef } from '@vueuse/core'
import { toRefs } from 'vue'
import type { Ref } from 'vue'

/** Shows the app's loading bar while `refValue` is true. Only reads `refValue`. */
export const syncRefLoading = (refValue: Readonly<Ref<boolean>>) => {
    const appStore = useAppStore()
    const { loading } = toRefs(appStore)
    syncRef(refValue, loading, { direction: 'ltr' })
}
