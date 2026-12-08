import { defineComponent, inject, PropType, ref, Ref, toRefs } from 'vue'
import { VBtn, VTooltip } from 'vuetify/components'
import { ConfirmState, useConfirmStore } from '@/store/reactivity/confirm'

import { isAxiosError } from 'axios'
import { ApiSuccessResponse, readErrorResponse, useAsyncAxios } from '@qnx/composables'
import type { ApiSuccessResponseValue } from '@qnx/composables'
import { useMessage } from '@/composables/message'

import { useVqListControls } from '@qnx/vuetify'
import { mdiDeleteOutline } from '@mdi/js'

type ActionMethod = 'PUT' | 'DELETE'
const VqDatatableItemAction = defineComponent({
  name: 'VqDatatableDeleteAction',
  props: {
    itemId: {
      type: String as PropType<string>,
      required: true
    },
    title: {
      type: String as PropType<string>,
      default: () => 'Delete this record?'
    },
    description: {
      type: String as PropType<string>,
      default: () => "This can't be undone."
    },
    hintTitle: {
      type: String as PropType<string>,
      default: () => 'Delete'
    },
    action: {
      type: String as PropType<string>,
      default: () => 'user/change-status'
    },
    method: {
      type: String as PropType<ActionMethod>,
      default: () => 'DELETE'
    },
    icon: {
      type: String as PropType<string>,
      default: () => mdiDeleteOutline
    }
  },

  setup(props, { attrs, slots }) {
    const tableId: Ref<string> = inject('tableListId', ref('form'))
    const confirmStore = useConfirmStore()
    const { icon, hintTitle } = toRefs(props)

    const callback = () =>
      executeConfirmAction({
        url: props.action,
        method: props.method,
        id: props.itemId
      })
        .then((res) => {
          const apiRes = new ApiSuccessResponse(res)
          const list = useVqListControls(tableId.value)

          confirmStore.close()
          useMessage.success(apiRes.getMessage() || 'Record deleted.')
          if (props.method === 'PUT') list.updateItem(props.itemId, apiRes.getData())
          else if (props.method === 'DELETE') list.removeItem(props.itemId)
        })
        .catch((error: unknown) => {
          confirmStore.close()
          // Other failures are already reported by the axios interceptor.
          const status = isAxiosError(error) ? error.response?.status : undefined
          if (status === 400 || status === 422) {
            useMessage.error(
              readErrorResponse(error).data?.message ??
                'Could not complete this action. Please try again.'
            )
          }
        })

    const showConfirmAction = () => {
      confirmStore.setConfirmValues({
        title: props.title,
        description: props.description,
        confirmText: props.method === 'DELETE' ? 'Delete' : 'Confirm',
        callback
      } as ConfirmState)

      confirmStore.showDialog()
    }
    return () => (
      <>
        <VTooltip text={props.hintTitle}>
          {{
            activator: ({ props }: any) => (
              <>
                <VBtn
                  variant="tonal"
                  size={32}
                  aria-label={hintTitle.value}
                  {...props}
                  {...attrs}
                  onClick={showConfirmAction}
                  color="error"
                  icon={icon.value}
                />
              </>
            )
          }}
        </VTooltip>
      </>
    )
  }
})
export default VqDatatableItemAction
//export type VqDatatableItemAction = InstanceType<typeof VqDatatableItemAction>

const executeConfirmAction = ({
  url,
  method,
  id
}: {
  url: string
  method: string
  id: string
}) => {
  return useAsyncAxios<ApiSuccessResponseValue>(`${url}/${id}`, { method })
}
