<template>
  <v-app-bar
    height="60"
    flat
    color="background"
    :absolute="customizer.settings.header === 'static'"
    :extended="horizontal"
    extension-height="44"
  >
    <v-app-bar-nav-icon
      v-if="!horizontal"
      aria-label="Toggle navigation"
      @click="appStore.changeSidebar"
    />

    <!-- Phones have no room for the name beside the header's four buttons. -->
    <AppLogo v-if="mobile || horizontal" :icon-only="xs" class="ms-3" />

    <v-spacer />
    <v-btn
      :icon="mdiTuneVariant"
      aria-label="Customize appearance"
      @click="customizer.panelOpen = !customizer.panelOpen"
    />


    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          :icon="modeIcon"
          :aria-label="`Theme: ${modeLabel}`"
        />
      </template>
      <v-list class="py-1" min-width="180" aria-label="Theme">
        <v-list-item
          v-for="option in modeOptions"
          :key="option.value"
          :prepend-icon="option.icon"
          :title="option.title"
          :subtitle="option.value === 'system' ? `Now ${customizer.resolvedTheme}` : undefined"
          :active="customizer.settings.mode === option.value"
          color="primary"
          role="menuitemradio"
          :aria-checked="customizer.settings.mode === option.value"
          @click="customizer.setMode(option.value)"
        >
          <template v-if="customizer.settings.mode === option.value" #append>
            <v-icon :icon="mdiCheck" size="18" />
          </template>
        </v-list-item>
      </v-list>
    </v-menu>

    <v-btn
      :icon="mdiBellOutline"
      aria-label="Notifications"
      @click="notificationToggle = !notificationToggle"
    />

    <v-menu location="bottom end">
      <template #activator="{ props }">
        <v-btn
          v-bind="props"
          :icon="mobile"
          class="me-2"
          :class="{ 'px-2': !mobile }"
          aria-label="Account menu"
        >
          <v-avatar color="accent" size="32" class="text-body-small font-weight-bold">
            {{ initials }}
          </v-avatar>
          <template v-if="!mobile">
            <span class="ms-2 d-inline-block text-truncate" style="max-width: 160px">
              {{ authProfile?.name }}
            </span>
            <v-icon size="18" class="ms-1" :icon="mdiChevronDown" />
          </template>
        </v-btn>
      </template>
      <v-card width="260" class="mt-2">
        <v-list class="py-1">
          <v-list-item
            :title="authProfile?.name"
            :subtitle="authProfile?.role?.title"
          />
          <v-divider class="my-1" />
          <v-list-item
            :prepend-icon="mdiAccountCircleOutline"
            title="My Profile"
            link
            @click="myProfileRoute"
          />
          <v-list-item
            :prepend-icon="mdiLogout"
            title="Logout"
            link
            @click="logoutUser"
          />
        </v-list>
      </v-card>
    </v-menu>

    <template v-if="horizontal" #extension>
      <HorizontalNav />
    </template>
  </v-app-bar>
  <Notification v-model="notificationToggle" />
</template>
<script lang="ts" setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import {
  mdiAccountCircleOutline,
  mdiBellOutline,
  mdiCheck,
  mdiChevronDown,
  mdiLogout,
  mdiTuneVariant
} from '@mdi/js'
import { MODE_OPTIONS as modeOptions } from '@/layouts/Admin/Customizer/modes'
import { useAppStore } from '@/store/reactivity/app'
import { useProfileStore } from '@/store/reactivity/profile'
import { useCustomizerStore } from '@/store/reactivity/customizer'
import { useAuthProfileRepository } from '@/composables/auth/useAuthUserRepository'
import { getInitials } from '@/composables/string'
import AppLogo from '@/components/Basic/AppLogo.vue'
import Notification from './Notification.vue'
import HorizontalNav from './HorizontalNav.vue'

const { mobile, xs } = useDisplay()

const customizer = useCustomizerStore()
const horizontal = computed(
  () => !mobile.value && customizer.settings.navLayout === 'horizontal'
)

//State management
const appStore = useAppStore()
const profileStore = useProfileStore()
const currentMode = computed(
  () => modeOptions.find(({ value }) => value === customizer.settings.mode)!
)
// In system mode, show what's on screen so the icon matches the page.
const modeIcon = computed(() =>
  customizer.settings.mode === 'system'
    ? modeOptions.find(({ value }) => value === customizer.resolvedTheme)!.icon
    : currentMode.value.icon
)
const modeLabel = computed(() => currentMode.value.title)
const authProfile = computed(() => profileStore.authProfile)

const initials = computed(() => getInitials(authProfile.value?.name))

//Router
const router = useRouter()
const myProfileRoute = () => router.push({ name: 'my-profile' })

//Auth Composable
const { logout } = useAuthProfileRepository()
const logoutUser = () => logout().then(() => router.push('/'))

const notificationToggle = ref(false)
</script>
