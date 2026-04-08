import { userService } from '~/services/user.service'

export function useSettings() {
  const authStore = useAuthStore()
  const uiStore = useUiStore()
  const { t } = useI18n()
  const loadingProfile = ref(false)
  const loadingPassword = ref(false)

  async function updateProfile(payload: { firstName: string; lastName: string; phone?: string }) {
    loadingProfile.value = true
    try {
      const res = await userService.updateProfile(payload)
      if (res.data) {
        authStore.user = res.data
        uiStore.showToast(t('settings.profileSaved'), 'success')
      }
    } catch (err: unknown) {
      const message = (err as { data?: { errors?: Array<{ message: string }> } })?.data?.errors?.[0]?.message ?? t('common.error')
      uiStore.showToast(message, 'error')
    } finally {
      loadingProfile.value = false
    }
  }

  async function changePassword(payload: { currentPassword: string; newPassword: string }) {
    loadingPassword.value = true
    try {
      await userService.changePassword(payload)
      uiStore.showToast(t('settings.passwordSaved'), 'success')
      return true
    } catch (err: unknown) {
      const message = (err as { data?: { errors?: Array<{ message: string }> } })?.data?.errors?.[0]?.message ?? t('common.error')
      uiStore.showToast(message, 'error')
      return false
    } finally {
      loadingPassword.value = false
    }
  }

  return { updateProfile, changePassword, loadingProfile, loadingPassword }
}
