import { accountService } from '~/services/account.service'
import type { ICreateAccountPayload } from '@shared/interfaces'

export function useAccounts() {
  const accountStore = useAccountStore()
  const uiStore = useUiStore()
  const { t } = useI18n()
  const loading = ref(false)

  async function fetchAccounts() {
    loading.value = true
    try {
      const res = await accountService.getAll()
      const meta = res.meta as { totalBalance?: number } | undefined
      accountStore.setAccounts(res.data ?? [], meta?.totalBalance ?? 0)
    } catch {
      uiStore.showToast(t('common.error'), 'error')
    } finally {
      loading.value = false
    }
  }

  async function createAccount(payload: ICreateAccountPayload) {
    loading.value = true
    try {
      const res = await accountService.create(payload)
      if (res.data) {
        accountStore.upsertAccount(res.data)
        uiStore.showToast('Compte ajouté', 'success')
      }
    } catch {
      uiStore.showToast(t('common.error'), 'error')
    } finally {
      loading.value = false
    }
  }

  async function deleteAccount(id: string) {
    loading.value = true
    try {
      await accountService.delete(id)
      accountStore.removeAccount(id)
      uiStore.showToast('Compte supprimé', 'success')
    } catch {
      uiStore.showToast(t('common.error'), 'error')
    } finally {
      loading.value = false
    }
  }

  return {
    accounts: computed(() => accountStore.accounts),
    totalBalance: computed(() => accountStore.totalBalance),
    loading,
    fetchAccounts,
    createAccount,
    deleteAccount,
  }
}
