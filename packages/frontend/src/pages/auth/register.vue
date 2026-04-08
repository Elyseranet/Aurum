<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { register, loading } = useAuth()

const form = reactive({
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  phone: '',
})
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const channel = ref<'email' | 'phone'>('email')
const passwordMismatch = ref(false)

function validatePasswords() {
  passwordMismatch.value = form.password !== form.confirmPassword
  return !passwordMismatch.value
}

async function onSubmit() {
  if (!validatePasswords()) return
  const payload = {
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    password: form.password,
    ...(channel.value === 'phone' ? { phone: form.phone } : {}),
  }
  await register(payload)
}
</script>

<template>
  <v-card rounded="xl" class="pa-6">
    <v-card-title class="text-h5 font-weight-bold text-center mb-1">
      {{ t('auth.registerTitle') }}
    </v-card-title>
    <v-card-subtitle class="text-center mb-6">
      {{ t('auth.registerSubtitle') }}
    </v-card-subtitle>

    <v-form @submit.prevent="onSubmit">
      <v-row class="mb-1">
        <v-col cols="6" class="pb-0">
          <v-text-field
            v-model="form.firstName"
            :label="t('auth.firstName')"
            variant="outlined"
            density="comfortable"
            data-cy="register-firstname"
            required
          />
        </v-col>
        <v-col cols="6" class="pb-0">
          <v-text-field
            v-model="form.lastName"
            :label="t('auth.lastName')"
            variant="outlined"
            density="comfortable"
            data-cy="register-lastname"
            required
          />
        </v-col>
      </v-row>

      <v-btn-toggle
        v-model="channel"
        mandatory
        color="primary"
        variant="outlined"
        density="comfortable"
        class="mb-4 w-100"
      >
        <v-btn value="email" class="flex-1-1" data-cy="register-channel-email">
          <v-icon start>mdi-email-outline</v-icon>
          {{ t('auth.registerViaEmail') }}
        </v-btn>
        <v-btn value="phone" class="flex-1-1" data-cy="register-channel-phone">
          <v-icon start>mdi-phone-outline</v-icon>
          {{ t('auth.registerViaPhone') }}
        </v-btn>
      </v-btn-toggle>

      <v-text-field
        v-if="channel === 'email'"
        v-model="form.email"
        :label="t('auth.email')"
        type="email"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-email-outline"
        class="mb-3"
        data-cy="register-email"
        required
      />
      <v-text-field
        v-else
        v-model="form.phone"
        :label="t('auth.phone')"
        type="tel"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-phone-outline"
        class="mb-3"
        data-cy="register-phone"
        required
      />

      <v-text-field
        v-model="form.password"
        :label="t('auth.password')"
        :type="showPassword ? 'text' : 'password'"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-lock-outline"
        :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
        class="mb-3"
        data-cy="register-password"
        required
        @click:append-inner="showPassword = !showPassword"
      />
      <v-text-field
        v-model="form.confirmPassword"
        :label="t('auth.confirmPassword')"
        :type="showConfirmPassword ? 'text' : 'password'"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-lock-check-outline"
        :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'"
        :error-messages="passwordMismatch ? t('auth.passwordMismatch') : ''"
        class="mb-6"
        data-cy="register-confirm-password"
        required
        @click:append-inner="showConfirmPassword = !showConfirmPassword"
        @blur="validatePasswords"
      />

      <v-btn
        type="submit"
        color="primary"
        block
        size="large"
        :loading="loading"
        data-cy="register-submit"
      >
        {{ t('auth.register') }}
      </v-btn>
    </v-form>

    <v-divider class="my-4" />

    <p class="text-center text-body-2">
      {{ t('auth.alreadyAccount') }}
      <NuxtLink to="/auth/login" class="text-primary font-weight-medium">
        {{ t('auth.login') }}
      </NuxtLink>
    </p>
  </v-card>
</template>
