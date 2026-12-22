import { defineAsyncComponent } from 'vue'
import { _axios } from '@/plugins/axios'
import { setAxiosInstance } from '@qnx/composables'
import type { App } from 'vue'

setAxiosInstance(_axios)

let library: Promise<typeof import('./components')> | undefined

/**
 * Load the library's shared tags once. They bring the form, validation and date
 * picker code, so they stay out of the first download: the dashboard doesn't
 * use them. Pages that do use them start it early.
 */
export const loadVqVuetify = () => (library ??= import('./components'))

type Name = keyof Awaited<ReturnType<typeof loadVqVuetify>>
const names = [
    'VqAutocomplete',
    'VqCheckbox',
    'VqDatePicker',
    'VqFileInput',
    'VqForm',
    'VqListLoadMoreBtn',
    'VqOtpInput',
    'VqSerialNo',
    'VqSubmitBtn',
    'VqTableFilter',
    'VqTextField',
    'VqTextarea'
] satisfies Name[]

export default {
    install: (app: App) => {
        for (const name of names) {
            app.component(
                name,
                defineAsyncComponent(() =>
                    loadVqVuetify().then((lib) => lib[name])
                )
            )
        }
    }
}
