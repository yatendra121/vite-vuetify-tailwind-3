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
    <div class="pa-4 pa-md-6">
      <v-row>
        <v-col cols="12">
          <vq-text-field name="title" label="Title" placeholder="Title" />
        </v-col>

        <v-col cols="12">
          <!-- Follows the light or dark theme by itself. -->
          <vq-text-editor
            name="description"
            :tinymce-script-src="tinymceScriptSrc"
          />
        </v-col>
        <v-col cols="12" class="d-flex justify-end">
            <vq-submit-btn></vq-submit-btn>
        </v-col>
      </v-row>
    </div>
    <!-- <v-btn color="primary" type="submit">Submit</v-btn> -->
  </vq-form>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import * as yup from 'yup'
import { useRoute } from 'vue-router'
import { useFormSuccess, useFormError } from '@/composables/formResponse'

import { Portal } from '@/utils/portal'
import type { PropType } from 'vue'
import type { InitialValues } from '@/types'

const tinymceScriptSrc = `${Portal.getInstance().getBaseUrl().replace(/\/+$/, '')}/static/tinymce/tinymce.min.js`

export default defineComponent({
  props: {
    initialValues: {
      type: Object as PropType<InitialValues>,
      default: () => undefined
    }
  },
  setup() {
    const schema = yup.object({
      title: yup.string().required().max(50).label('Title'),
      description: yup.string().required().max(5000).label('Name')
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
