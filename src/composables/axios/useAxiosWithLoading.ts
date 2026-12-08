import { useAxios } from '@qnx/composables'
import { computed } from 'vue'
import { syncRefLoading } from '../loading'
import type { UseAxiosOptions } from '@qnx/composables'
import type { ApiSuccessResponseValue } from '@qnx/composables'

export function useAxiosWithLoading<T>(url: string, args: UseAxiosOptions) {
    // useAxios aborts the request itself when the page is left before it answers.
    const { data, isLoading, error, errorData } = useAxios<
        ApiSuccessResponseValue<T>
    >(url, args)

    syncRefLoading(isLoading)

    const failed = computed(() => !!error.value || !!errorData.value)

    return { response: data, loading: isLoading, failed }
}
