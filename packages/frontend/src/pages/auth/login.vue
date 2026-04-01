<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { login, loading } = useAuth()

const form = reactive({ email: '', password: '' })
const showPassword = ref(false)

async function onSubmit() {
  await login(form)
}
</script>

<template>
  <v-card rounded="xl" class="pa-6">
    <v-card-title class="text-h5 font-weight-bold text-center mb-1">
      {{ t('auth.loginTitle') }}
    </v-card-title>
    <v-card-subtitle class="text-center mb-6">
      {{ t('auth.loginSubtitle') }}
    </v-card-subtitle>

    <v-form @submit.prevent="onSubmit">
      <v-text-field
        v-model="form.email"
        :label="t('auth.email')"
        type="email"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-email-outline"
        class="mb-3"
        data-cy="login-email"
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
        class="mb-1"
        data-cy="login-password"
        required
        @click:append-inner="showPassword = !showPassword"
      />

      <div class="d-flex justify-end mb-4">
        <NuxtLink to="/auth/forgot-password" class="text-caption text-primary">
          {{ t('auth.forgotPassword') }}
        </NuxtLink>
      </div>

      <v-btn
        type="submit"
        color="primary"
        block
        size="large"
        :loading="loading"
        data-cy="login-submit"
      >
        {{ t('auth.login') }}
      </v-btn>
    </v-form>

    <v-divider class="my-4" />

    <p class="text-center text-body-2">
      {{ t('auth.noAccount') }}
      <NuxtLink to="/auth/register" class="text-primary font-weight-medium">
        {{ t('auth.register') }}
      </NuxtLink>
    </p>
  </v-card>
</template>
