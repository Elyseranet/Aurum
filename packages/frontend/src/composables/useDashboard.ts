import { dashboardService } from '~/services/dashboard.service'

export function useDashboard() {
  const store = useDashboardStore()
  const uiStore = useUiStore()
  const loading = ref(false)

  async function fetchSummary(force = false) {
    if (!force && !store.isStale) return
    loading.value = true
    try {
      const res = await dashboardService.getSummary()
      if (res.data) store.setSummary(res.data)
    } catch {
      uiStore.showToast('Impossible de charger le tableau de bord', 'error')
    } finally {
      loading.value = false
    }
  }

  return {
    summary: computed(() => store.summary),
    loading,
    fetchSummary,
  }
}
