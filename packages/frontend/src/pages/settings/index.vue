<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t } = useI18n()
const { locale } = useI18n()
const authStore = useAuthStore()
const uiStore = useUiStore()
const { updateProfile, changePassword, loadingProfile, loadingPassword } = useSettings()
const { logout } = useAuth()

// Profile form
const profileForm = reactive({
  firstName: authStore.user?.firstName ?? '',
  lastName: authStore.user?.lastName ?? '',
  phone: authStore.user?.phone ?? '',
})

// Password form
const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)
const passwordMismatch = ref(false)

const userInitials = computed(() => {
  const f = authStore.user?.firstName?.[0] ?? ''
  const l = authStore.user?.lastName?.[0] ?? ''
  return (f + l).toUpperCase()
})

const LOCALES = [
  { value: 'fr', label: 'Français' },
  { value: 'en', label: 'English' },
]

async function onSaveProfile() {
  await updateProfile(profileForm)
}

async function onChangePassword() {
  passwordMismatch.value = passwordForm.newPassword !== passwordForm.confirmPassword
  if (passwordMismatch.value) return
  const ok = await changePassword({
    currentPassword: passwordForm.currentPassword,
    newPassword: passwordForm.newPassword,
  })
  if (ok) {
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  }
}

function onLocaleChange(val: string) {
  uiStore.setLocale(val)
  locale.value = val
}
</script>

<template>
  <div>
    <div class="d-flex align-center mb-6">
      <h1 class="text-h4 font-weight-bold">{{ t('nav.settings') }}</h1>
    </div>

    <v-row>
      <!-- Profil -->
      <v-col cols="12" lg="8">
        <v-card rounded="xl" class="pa-5 mb-4">
          <div class="d-flex align-center mb-5">
            <v-avatar color="primary" size="56" class="mr-4">
              <span class="text-h6 font-weight-bold">{{ userInitials }}</span>
            </v-avatar>
            <div>
              <p class="text-subtitle-1 font-weight-semibold">{{ authStore.fullName }}</p>
              <p class="text-caption text-medium-emphasis">{{ authStore.user?.email }}</p>
            </div>
          </div>

          <p class="text-subtitle-2 font-weight-semibold mb-4">{{ t('settings.profile') }}</p>

          <v-form @submit.prevent="onSaveProfile">
            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="profileForm.firstName"
                  :label="t('auth.firstName')"
                  variant="outlined"
                  density="comfortable"
                  data-cy="settings-firstname"
                  required
                />
              </v-col>
              <v-col cols="12" sm="6">
                <v-text-field
                  v-model="profileForm.lastName"
                  :label="t('auth.lastName')"
                  variant="outlined"
                  density="comfortable"
                  data-cy="settings-lastname"
                  required
                />
              </v-col>
            </v-row>

            <v-text-field
              :model-value="authStore.user?.email"
              :label="t('auth.email')"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-email-outline"
              class="mb-3"
              readonly
              disabled
            />

            <v-text-field
              v-model="profileForm.phone"
              :label="t('auth.phone')"
              type="tel"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-phone-outline"
              class="mb-4"
              data-cy="settings-phone"
            />

            <v-btn
              type="submit"
              color="primary"
              :loading="loadingProfile"
              data-cy="settings-save-profile"
            >
              {{ t('settings.saveProfile') }}
            </v-btn>
          </v-form>
        </v-card>

        <!-- Sécurité -->
        <v-card rounded="xl" class="pa-5">
          <p class="text-subtitle-2 font-weight-semibold mb-4">{{ t('settings.security') }}</p>

          <v-form @submit.prevent="onChangePassword">
            <v-text-field
              v-model="passwordForm.currentPassword"
              :label="t('settings.currentPassword')"
              :type="showCurrent ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-lock-outline"
              :append-inner-icon="showCurrent ? 'mdi-eye-off' : 'mdi-eye'"
              class="mb-3"
              data-cy="settings-current-password"
              required
              @click:append-inner="showCurrent = !showCurrent"
            />
            <v-text-field
              v-model="passwordForm.newPassword"
              :label="t('settings.newPassword')"
              :type="showNew ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-lock-reset"
              :append-inner-icon="showNew ? 'mdi-eye-off' : 'mdi-eye'"
              class="mb-3"
              data-cy="settings-new-password"
              required
              @click:append-inner="showNew = !showNew"
            />
            <v-text-field
              v-model="passwordForm.confirmPassword"
              :label="t('auth.confirmPassword')"
              :type="showConfirm ? 'text' : 'password'"
              variant="outlined"
              density="comfortable"
              prepend-inner-icon="mdi-lock-check-outline"
              :append-inner-icon="showConfirm ? 'mdi-eye-off' : 'mdi-eye'"
              :error-messages="passwordMismatch ? t('auth.passwordMismatch') : ''"
              class="mb-4"
              data-cy="settings-confirm-password"
              required
              @click:append-inner="showConfirm = !showConfirm"
              @blur="passwordMismatch = passwordForm.newPassword !== passwordForm.confirmPassword"
            />

            <v-btn
              type="submit"
              color="primary"
              :loading="loadingPassword"
              data-cy="settings-save-password"
            >
              {{ t('settings.savePassword') }}
            </v-btn>
          </v-form>
        </v-card>
      </v-col>

      <!-- Préférences + Compte -->
      <v-col cols="12" lg="4">
        <!-- Préférences -->
        <v-card rounded="xl" class="pa-5 mb-4">
          <p class="text-subtitle-2 font-weight-semibold mb-4">{{ t('settings.preferences') }}</p>

          <p class="text-caption text-medium-emphasis mb-2 text-uppercase">{{ t('settings.theme') }}</p>
          <v-btn-toggle
            :model-value="uiStore.theme"
            mandatory
            color="primary"
            variant="outlined"
            density="comfortable"
            class="mb-5 w-100"
            @update:model-value="uiStore.toggleTheme"
          >
            <v-btn value="dark" class="flex-1-1" data-cy="settings-theme-dark">
              <v-icon start>mdi-weather-night</v-icon>
              {{ t('settings.themeDark') }}
            </v-btn>
            <v-btn value="light" class="flex-1-1" data-cy="settings-theme-light">
              <v-icon start>mdi-weather-sunny</v-icon>
              {{ t('settings.themeLight') }}
            </v-btn>
          </v-btn-toggle>

          <p class="text-caption text-medium-emphasis mb-2 text-uppercase">{{ t('settings.language') }}</p>
          <v-btn-toggle
            :model-value="uiStore.locale"
            mandatory
            color="primary"
            variant="outlined"
            density="comfortable"
            class="w-100"
            @update:model-value="onLocaleChange"
          >
            <v-btn
              v-for="loc in LOCALES"
              :key="loc.value"
              :value="loc.value"
              class="flex-1-1"
              :data-cy="`settings-locale-${loc.value}`"
            >
              {{ loc.label }}
            </v-btn>
          </v-btn-toggle>
        </v-card>

        <!-- Compte -->
        <v-card rounded="xl" class="pa-5">
          <p class="text-subtitle-2 font-weight-semibold mb-4">{{ t('settings.account') }}</p>

          <div class="d-flex align-center justify-space-between mb-3">
            <div>
              <p class="text-body-2">{{ t('settings.plan') }}</p>
              <p class="text-caption text-medium-emphasis">{{ authStore.user?.plan }}</p>
            </div>
            <v-chip color="primary" size="small" variant="tonal">
              {{ authStore.user?.plan?.toUpperCase() }}
            </v-chip>
          </div>

          <v-divider class="mb-4" />

          <v-btn
            variant="outlined"
            color="error"
            block
            prepend-icon="mdi-logout"
            data-cy="settings-logout"
            @click="logout"
          >
            {{ t('auth.logout') }}
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>
