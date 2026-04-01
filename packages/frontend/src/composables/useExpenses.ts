import { expensesService } from '~/services/expenses.service'
import type { IExpenseSummary } from '@shared/interfaces'

export function useExpenses() {
  const uiStore = useUiStore()
  const summary = ref<IExpenseSummary | null>(null)
  const loading = ref(false)

  async function fetchSummary(params: { from?: string; to?: string; accountId?: string } = {}) {
    loading.value = true
    try {
      const res = await expensesService.getSummary(params)
      summary.value = res.data
    } catch {
      uiStore.showToast('Impossible de charger les dépenses', 'error')
    } finally {
      loading.value = false
    }
  }

  return { summary, loading, fetchSummary }
}
