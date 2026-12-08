<template>
  <!-- Uses no fixed props, so it shows exactly what the global settings do. -->
  <v-card class="pa-3">
    <div class="d-flex flex-wrap align-center ga-2 mb-3">
      <v-btn color="primary">Button</v-btn>
      <v-chip color="primary" size="small">Chip</v-chip>
      <v-badge content="3" color="error" inline>
        <v-avatar color="primary" variant="tonal" size="32">
          <span class="text-body-small font-weight-bold">AB</span>
        </v-avatar>
      </v-badge>
    </div>
    <v-text-field label="Text field" hide-details class="mb-2" />
    <v-select
      label="Select"
      :items="['One', 'Two']"
      model-value="One"
      hide-details
      class="mb-2"
    />
    <div class="d-flex align-center ga-2 mb-2">
      <v-checkbox :model-value="true" label="Check" hide-details />
      <v-switch :model-value="true" label="Switch" hide-details />
    </div>
    <v-alert type="info" text="Alert message" class="mb-3" />

    <v-tabs v-model="tab" class="mb-2">
      <v-tab value="one">Orders</v-tab>
      <v-tab value="two">Returns</v-tab>
    </v-tabs>
    <v-table class="mb-3 border rounded">
      <thead>
        <tr>
          <th>Product</th>
          <th class="text-end">Stock</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.name">
          <td>{{ row.name }}</td>
          <td class="text-end">{{ row.stock }}</td>
        </tr>
      </tbody>
    </v-table>
    <v-progress-linear :model-value="60" class="mb-3" aria-label="Sample progress" />

    <div class="d-flex flex-wrap ga-2">
      <v-tooltip text="Shows a sample notification">
        <template #activator="{ props }">
          <v-btn
            v-bind="props"
            variant="tonal"
            color="primary"
            @click="message.success('This is a sample notification.')"
          >
            Notification
          </v-btn>
        </template>
      </v-tooltip>
      <v-btn variant="tonal" color="primary" @click="dialog = true">Dialog</v-btn>
    </div>

    <v-dialog v-model="dialog">
      <v-card title="Sample dialog">
        <v-card-text>
          Width, animation and the dimmed page follow your settings.
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialog = false">Close</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import { useMessage as message } from '@/composables/message'

const tab = ref('one')
const dialog = ref(false)
const rows = [
  { name: 'Desk lamp', stock: 24 },
  { name: 'Notebook', stock: 112 }
]
</script>
