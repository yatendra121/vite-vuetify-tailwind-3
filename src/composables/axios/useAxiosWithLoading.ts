import { useAxios } from '@qnx/composables'
import { syncRefLoading } from '../loading'
import type { UseAxiosOptions } from '@qnx/composables'
import type { ApiSuccessResponseValue } from '@qnx/composables'

export function useAxiosWithLoading<T>(url: string, args: UseAxiosOptions) {
    // useAxios aborts the request itself when the page is left before it answers.
    const { data, isLoading } = useAxios<ApiSuccessResponseValue<T>>(url, args)

    syncRefLoading(isLoading)

    return { response: data }
}
