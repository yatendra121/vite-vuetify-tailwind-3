<template>
  <vq-form
    id="static_page_form"
    :action="`static-page/${route.meta.key}`"
    method="PUT"
    :initial-values="initialValues"
    :validation-schema="schema"
    @success="useFormSuccess"
    @error="useFormError"
  >
    <FormSection title="Page content" description="Published as written on the public site.">
      <v-col cols="12">
        <vq-text-field name="title" label="Title" placeholder="Title" />
      </v-col>
      <v-col cols="12">
        <div class="static-page-editor">
          <!-- Follows the light or dark theme by itself. -->
          <vq-text-editor
            label="Description"
            name="description"
            :tinymce-script-src="tinymceScriptSrc"
          />
        </div>
      </v-col>
    </FormSection>
    <FormActions hide-cancel>
      <vq-submit-btn text="Save changes"></vq-submit-btn>
    </FormActions>
  </vq-form>
</template>

<script lang="ts">
import { defineAsyncComponent, defineComponent } from 'vue'
import * as yup from 'yup'
import { useRoute } from 'vue-router'
import { useFormSuccess, useFormError } from '@/composables/formResponse'

import { Portal } from '@/utils/portal'
import type { PropType } from 'vue'
import type { InitialValues } from '@/types'

// The rich text editor is only needed on this page.
const VqTextEditor = defineAsyncComponent(async () => {
  const { VqTextEditor } = await import('@qnx/vuetify/integrations')
  return VqTextEditor
})
const tinymceScriptSrc = `${Portal.getInstance().getBaseUrl().replace(/\/+$/, '')}/static/tinymce/tinymce.min.js`

export default defineComponent({
  components: { VqTextEditor },
  props: {
    initialValues: {
      type: Object as PropType<InitialValues>,
      default: () => undefined
    }
  },
  setup() {
    const schema = yup.object({
      title: yup.string().required().max(50).label('Title'),
      description: yup.string().required().max(5000).label('Description')
    })

    const route = useRoute()

    return {
      schema,
      route,
      tinymceScriptSrc,
      useFormSuccess,
      useFormError
    }
  }
})
</script>

<style scoped>
/* Shown until the rich text editor loads, or if its script can't be fetched. */
.static-page-editor :deep(textarea) {
  display: block;
  width: 100%;
  min-height: 240px;
  padding: 12px 16px;
  border: thin solid rgba(var(--v-border-color), 0.4);
  border-radius: 4px;
  background: transparent;
  color: inherit;
  font: inherit;
}
</style>
