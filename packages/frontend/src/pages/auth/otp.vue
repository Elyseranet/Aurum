<script setup lang="ts">
import { OTP_CHANNEL } from '@shared/enums'

definePageMeta({ layout: 'auth', middleware: 'otp' })

const { t } = useI18n()
const { verify, resend, loading, resendCooldown, channel, destination } = useOtp()

const code = ref('')

async function onSubmit() {
  if (code.value.length !== 6) return
  await verify(code.value)
}

function onCodeInput() {
  code.value = code.value.replace(/\D/g, '').slice(0, 6)
}
</script>

<template>
  <v-card rounded="xl" class="pa-6">
    <v-card-title class="text-h5 font-weight-bold text-center mb-1">
      {{ t('auth.otpTitle') }}
    </v-card-title>
    <v-card-subtitle class="text-center mb-2">
      <v-icon size="small" class="mr-1">
        {{ channel === OTP_CHANNEL.PHONE ? 'mdi-message-text-outline' : 'mdi-email-outline' }}
      </v-icon>
      {{ channel === OTP_CHANNEL.PHONE ? t('auth.otpChannelPhone') : t('auth.otpChannelEmail') }}
    </v-card-subtitle>
    <p class="text-center text-body-2 text-medium-emphasis mb-6">
      {{ t('auth.otpSubtitle', { destination }) }}
    </p>

    <v-form @submit.prevent="onSubmit">
      <v-text-field
        v-model="code"
        :label="t('auth.otpCodeLabel')"
        variant="outlined"
        density="comfortable"
        inputmode="numeric"
        maxlength="6"
        prepend-inner-icon="mdi-shield-key-outline"
        class="mb-2 otp-input"
        data-cy="otp-code"
        autofocus
        required
        @input="onCodeInput"
      />

      <v-btn
        type="submit"
        color="primary"
        block
        size="large"
        :loading="loading"
        :disabled="code.length !== 6"
        class="mb-3"
        data-cy="otp-submit"
      >
        {{ t('auth.otpVerify') }}
      </v-btn>

      <v-btn
        variant="text"
        block
        :disabled="resendCooldown > 0 || loading"
        data-cy="otp-resend"
        @click="resend"
      >
        {{ resendCooldown > 0 ? t('auth.otpResendIn', { seconds: resendCooldown }) : t('auth.otpResend') }}
      </v-btn>
    </v-form>

    <v-divider class="my-4" />

    <p class="text-center text-body-2">
      <NuxtLink to="/auth/register" class="text-primary font-weight-medium">
        {{ t('common.back') }}
      </NuxtLink>
    </p>
  </v-card>
</template>

<style scoped>
.otp-input :deep(input) {
  text-align: center;
  font-size: 1.5rem;
  letter-spacing: 0.5rem;
}
</style>
