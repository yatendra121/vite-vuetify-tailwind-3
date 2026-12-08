<script lang="ts" setup>
import { useAxiosWithLoading } from '@/composables/axios'
import { defineAsyncComponent, ref } from 'vue'
import { useRoute } from 'vue-router'

//types
import { ProductWithImage } from './types'

//components
const ProductForm = defineAsyncComponent(
  () => import(/* webpackChunkName: "product" */ './form.vue')
)

const route = useRoute()

const { response } = useAxiosWithLoading<ProductWithImage>(
  `product/${route.params.id}`,
  {
    method: 'GET'
  }
)

const formId = 'product_form'

</script>
<template>
  <title-layout>
    <vq-back-btn></vq-back-btn>
  </title-layout>

  <v-card class="form-card">
    <ProductForm
        :id="formId"
        :action="`product/${route.params.id}`"
        method="PUT"
        :initial-values="response?.data"
      />
  </v-card>
</template>
