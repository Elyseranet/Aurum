import { authService } from '~/services/auth.service'
import type { ILoginPayload, IRegisterPayload } from '@shared/interfaces'

export function useAuth() {
  const authStore = useAuthStore()
  const uiStore = useUiStore()
  const { t } = useI18n()
  const loading = ref(false)

  async function login(payload: ILoginPayload) {
    loading.value = true
    try {
      const res = await authService.login(payload)
      if (res.data) {
        authStore.setSession(res.data.user, res.data.token)
        await navigateTo('/dashboard')
      }
    } catch (err: unknown) {
      const message = (err as { data?: { errors?: Array<{ message: string }> } })?.data?.errors?.[0]?.message ?? t('common.error')
      uiStore.showToast(message, 'error')
    } finally {
      loading.value = false
    }
  }

  async function register(payload: IRegisterPayload) {
    loading.value = true
    try {
      const res = await authService.register(payload)
      if (res.data) {
        authStore.setSession(res.data.user, res.data.token)
        await navigateTo('/dashboard')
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
