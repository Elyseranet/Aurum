<script setup lang="ts">
definePageMeta({ layout: 'auth' })

const { t } = useI18n()
const { register, loading } = useAuth()

const form = reactive({ email: '', password: '', firstName: '', lastName: '' })
const showPassword = ref(false)

async function onSubmit() {
  await register(form)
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
      <v-row>
        <v-col cols="6">
          <v-text-field
            v-model="form.firstName"
            :label="t('auth.firstName')"
            variant="outlined"
            density="comfortable"
            data-cy="register-firstname"
            required
          />
        </v-col>
        <v-col cols="6">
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
      <v-text-field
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
        v-model="form.password"
        :label="t('auth.password')"
        :type="showPassword ? 'text' : 'password'"
        variant="outlined"
        density="comfortable"
        prepend-inner-icon="mdi-lock-outline"
        :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
        class="mb-6"
        data-cy="register-password"
        required
        @click:append-inner="showPassword = !showPassword"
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
