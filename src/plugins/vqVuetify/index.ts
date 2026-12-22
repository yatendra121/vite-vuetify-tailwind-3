import { _axios } from '@/plugins/axios'

import vqVuetify from '@qnx/vuetify'
import { setAxiosInstance } from '@qnx/composables'

import VqVuetifyIntegrations from '@qnx/vuetify/integrations'

export default { vqVuetify, VqVuetifyIntegrations }

setAxiosInstance(_axios)
