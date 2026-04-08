import { authService } from '~/services/auth.service'
import type { ILoginPayload, IRegisterPayload, IRegistrationPendingResponse } from '@shared/interfaces'

export function useAuth() {
  const authStore = useAuthStore()
  const otpStore = useOtpStore()
  const uiStore = useUiStore()
  const { t } = useI18n()
  const loading = ref(false)

  function handleOtpRedirect(data: IRegistrationPendingResponse) {
    otpStore.setPending(data.registrationToken, data.channel, data.destination)
    navigateTo('/auth/otp')
  }

  async function login(payload: ILoginPayload) {
    loading.value = true
    try {
      const res = await authService.login(payload)
      if (res.data) {
        authStore.setSession(res.data.user, res.data.token)
        await navigateTo('/dashboard')
      }
    } catch (err: unknown) {
      const error = err as { status?: number; data?: { data?: IRegistrationPendingResponse; errors?: Array<{ code?: string; message: string }> } }
      const firstError = error?.data?.errors?.[0]
      if (error?.status === 403 && firstError?.code === 'EMAIL_NOT_VERIFIED' && error?.data?.data) {
        handleOtpRedirect(error.data.data)
        return
      }
      uiStore.showToast(firstError?.message ?? t('common.error'), 'error')
    } finally {
      loading.value = false
    }
  }

  async function register(payload: IRegisterPayload) {
    loading.value = true
    try {
      const res = await authService.register(payload)
      if (res.data) {
        handleOtpRedirect(res.data)
      }
    } catch (err: unknown) {
      const message = (err as { data?: { errors?: Array<{ message: string }> } })?.data?.errors?.[0]?.message ?? t('common.error')
      uiStore.showToast(message, 'error')
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    try {
      await authService.logout()
    } finally {
      authStore.logout()
      await navigateTo('/auth/login')
    }
  }

  return { login, register, logout, loading }
}
