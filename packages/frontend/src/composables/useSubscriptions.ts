import { subscriptionService } from '~/services/subscription.service'
import type { ISubscription } from '@shared/interfaces'

export function useSubscriptions() {
  const store = useSubscriptionStore()
  const uiStore = useUiStore()

  async function fetchSummary() {
    store.loading = true
    try {
      const res = await subscriptionService.getSummary()
      store.setSummary(res.data.subscriptions, res.data.totalMonthly, res.data.totalYearly)
    } catch {
      uiStore.showToast('Impossible de charger les abonnements', 'error')
    } finally {
      store.loading = false
    }
  }

  async function createSubscription(data: Omit<ISubscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    try {
      const res = await subscriptionService.create(data)
      store.upsertSubscription(res.data)
      uiStore.showToast('Abonnement ajouté', 'success')
      return res.data
    } catch {
      uiStore.showToast('Impossible d\'ajouter l\'abonnement', 'error')
    }
  }

  async function updateSubscription(id: string, data: Partial<ISubscription>) {
    try {
      const res = await subscriptionService.update(id, data)
      store.upsertSubscription(res.data)
      uiStore.showToast('Abonnement mis à jour', 'success')
      return res.data
    } catch {
      uiStore.showToast('Impossible de mettre à jour l\'abonnement', 'error')
    }
  }

  async function deleteSubscription(id: string) {
    try {
      await subscriptionService.remove(id)
      store.removeSubscription(id)
      uiStore.showToast('Abonnement supprimé', 'success')
    } catch {
      uiStore.showToast('Impossible de supprimer l\'abonnement', 'error')
    }
  }

  return {
    subscriptions: computed(() => store.subscriptions),
    totalMonthly: computed(() => store.totalMonthly),
    totalYearly: computed(() => store.totalYearly),
    loading: computed(() => store.loading),
    fetchSummary,
    createSubscription,
    updateSubscription,
    deleteSubscription,
  }
}
