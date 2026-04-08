import { otpService } from '~/services/otp.service'

export function useOtp() {
  const authStore = useAuthStore()
  const otpStore = useOtpStore()
  const uiStore = useUiStore()
  const { t } = useI18n()
  const loading = ref(false)
  const resendCooldown = ref(0)
  let countdownInterval: ReturnType<typeof setInterval> | null = null

  function startCountdown(resendAt: string) {
    if (countdownInterval) clearInterval(countdownInterval)
    const target = new Date(resendAt).getTime()
    resendCooldown.value = Math.max(0, Math.ceil((target - Date.now()) / 1000))
    countdownInterval = setInterval(() => {
      resendCooldown.value = Math.max(0, Math.ceil((target - Date.now()) / 1000))
      if (resendCooldown.value === 0 && countdownInterval) {
        clearInterval(countdownInterval)
        countdownInterval = null
      }
    }, 1000)
  }

  async function verify(code: string) {
    if (!otpStore.registrationToken) return
    loading.value = true
    try {
      const res = await otpService.verify({ registrationToken: otpStore.registrationToken, code })
      if (res.data) {
        authStore.setSession(res.data.user, res.data.token)
        otpStore.clear()
        await navigateTo('/dashboard')
      }
    } catch (err: unknown) {
      const message = (err as { data?: { errors?: Array<{ message: string }> } })?.data?.errors?.[0]?.message ?? t('common.error')
      uiStore.showToast(message, 'error')
    } finally {
      loading.value = false
    }
  }

  async function resend() {
    if (!otpStore.registrationToken) return
    loading.value = true
    try {
      const res = await otpService.resend({ registrationToken: otpStore.registrationToken })
      if (res.data) {
        otpStore.registrationToken = res.data.registrationToken
        startCountdown(res.data.resendAt)
        uiStore.showToast(t('auth.otpResendSuccess'), 'success')
      }
    } catch (err: unknown) {
      const error = err as { data?: { errors?: Array<{ message: string; details?: { retryAfter?: number } }> } }
      const firstError = error?.data?.errors?.[0]
      if (firstError?.details?.retryAfter) {
        resendCooldown.value = firstError.details.retryAfter
      }
      uiStore.showToast(firstError?.message ?? t('common.error'), 'error')
    } finally {
      loading.value = false
    }
  }

  onUnmounted(() => {
    if (countdownInterval) clearInterval(countdownInterval)
  })

  return {
    verify,
    resend,
    loading,
    resendCooldown,
    channel: computed(() => otpStore.channel),
    destination: computed(() => otpStore.destination),
  }
}
