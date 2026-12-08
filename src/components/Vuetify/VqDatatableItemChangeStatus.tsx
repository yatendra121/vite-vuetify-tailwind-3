import { defineComponent, inject, PropType, Ref, ref } from 'vue'
import { VSwitch } from 'vuetify/components'
import { isAxiosError } from 'axios'
import { ApiResponse, readErrorResponse, useAsyncAxios } from '@qnx/composables'
import type { ApiResponseValue } from '@qnx/composables'
import { useMessage } from '@/composables/message'
import { useVqListControls } from '@qnx/vuetify'

//types
type Value = 'active' | 'inactive'

const VqDatatableItemChangeStatus = defineComponent({
  name: 'VqDatatableItemChangeStatus',
  props: {
    itemId: {
      type: String as PropType<string>,
      required: true
    },
    itemValue: {
      type: String as PropType<Value>,
      required: true
    },
    trueValue: {
      type: String as PropType<Value>,
      default: () => 'active'
    },
    falseValue: {
      type: String as PropType<Value>,
      default: () => 'inactive'
    },
    action: {
      type: String as PropType<string>,
      default: () => 'user/change-status'
    },
    method: {
      type: String as PropType<'PUT'>,
      default: () => 'PUT'
    }
  },

  setup(props) {
    const tableId: Ref<string> = inject('tableListId', ref('form'))

    const loading = ref(false)
    const updateValue = (value: Value | null) => {
      if (!value) return
      loading.value = true
      useAsyncAxios<ApiResponseValue<{ status: Value }>>(
        `${props.action}/${props.itemId}`,
        {
          method: props.method
        }
      )
        .then((res) => {
          const apiRes = new ApiResponse<{ status: Value }>(res)
          useMessage.success(apiRes.getMessage() || 'Status updated.')
          // The response holds only the new status: set it on the row, keeping the rest.
          useVqListControls(tableId.value).updateItem(
            props.itemId,
            'status',
            apiRes.getData()?.status ?? value
          )
        })
        .catch((error: unknown) => {
          // Other failures are already reported by the axios interceptor.
          const status = isAxiosError(error) ? error.response?.status : undefined
          if (status === 400 || status === 422) {
            useMessage.error(
              readErrorResponse(error).data?.message ??
                'Could not update the status. Please try again.'
            )
          }
        })
        .finally(() => {
          loading.value = false
        })
    }

    return () => (
      <>
        <VSwitch
          hideDetails
          density="compact"
          aria-label="Change status"
          modelValue={props.itemValue}
          trueValue={props.trueValue}
          falseValue={props.falseValue}
          loading={loading.value}
          onUpdate:modelValue={updateValue}
        />
      </>
    )
  }
})
export default VqDatatableItemChangeStatus
