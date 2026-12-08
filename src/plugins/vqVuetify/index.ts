import { _axios } from '@/plugins/axios'

import vqVuetify from '@qnx/vuetify'
import { setAxiosInstance } from '@qnx/composables'

import VqVuetifyIntegrations, { setConfig } from '@qnx/vuetify/integrations'
import { Portal } from '@/utils/portal'

export default { vqVuetify, VqVuetifyIntegrations }

setAxiosInstance(_axios)
setConfig({ baseUrl: Portal.getInstance().getBaseUrl() })
