<script lang="ts">
import { defineComponent } from 'vue'

//composables
import {
  useFormSuccess,
  useFormError,
  useFormClientError
} from '@/composables/formResponse'
import { validationSchema } from './formSchema'
import { VqTextField, VqFileInput } from '@qnx/vuetify'

//types
import type { PropType } from 'vue'
import type { FormMethod } from '@/types'
import type { CategoryWithImage } from './types'

export default defineComponent({
  components: {
    VqTextField,
    VqFileInput
  },
  props: {
    id: {
      type: String,
      required: true
    },
    action: {
      type: String,
      default: () => 'category'
    },
    method: {
      type: String as PropType<FormMethod>,
      default: () => 'POST'
    },
    initialValues: {
      type: Object as PropType<CategoryWithImage>,
      default: () => undefined
    },
    valuesSchema: {
      type: Object,
      default: () => undefined
    }
  },
  setup() {
    return {
      useFormSuccess,
      validationSchema,
      useFormError,
      useFormClientError
    }
  }
})
</script>

<template>
  <vq-form
    :id="id"
    :action="action"
    :method="method"
    :validation-schema="validationSchema"
    :values-schema="valuesSchema"
    :initial-values="initialValues"
    :form-data="true"
    @success="useFormSuccess"
    @error="useFormError"
    @invalid="useFormClientError"
  >
    <template #default>
      <div class="pa-4 pa-md-6">
        <v-row>
          <v-col cols="12" sm="6">
            <VqTextField name="name" label="Name" placeholder="Name" />
          </v-col>
          <v-col cols="12" sm="6">
            <!-- Sent as images[file][n], the key the API has always received. -->
            <VqFileInput
              multiple
              name="images[file]"
              label="Category Image"
              placeholder="Category Image"
            />
          </v-col>
          <v-col cols="12">
            <v-row>
              <v-col
cols="6" sm="2"
                v-for="image in initialValues?.images"
                :key="image.id"
              >
                <v-img
                  :src="image.path"
                  :lazy-src="image.thumbPath"
                  aspect-ratio="1"
                  cover
                  class="bg-surface-variant rounded-lg"
                >
                  <template #placeholder>
                    <v-row
                      class="fill-height ma-0"
                      align="center"
                      justify="center"
                    >
                      <v-progress-circular
                        indeterminate
                        color="primary"
                      ></v-progress-circular>
                    </v-row>
                  </template>
                </v-img> </v-col
            ></v-row>
          </v-col>
          <v-col cols="12" class="d-flex justify-end">
            <vq-submit-btn></vq-submit-btn>
          </v-col>
        </v-row>
      </div>
    </template>
  </vq-form>
</template>
