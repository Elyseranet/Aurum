import { transactionService } from '~/services/transaction.service'
import type { ITransactionFilter } from '@shared/interfaces'

export function useTransactions() {
  const store = useTransactionStore()
  const uiStore = useUiStore()
  const loading = ref(false)

  async function fetchTransactions(filter: ITransactionFilter = {}) {
    loading.value = true
    try {
      const res = await transactionService.getAll({ ...filter, page: store.page, limit: store.limit })
      const pagination = res.meta?.pagination
      store.setTransactions(res.data ?? [], pagination?.total ?? 0)
    } catch {
      uiStore.showToast('Impossible de charger les transactions', 'error')
    } finally {
      loading.value = false
    }
  }

  async function changePage(page: number, filter: ITransactionFilter = {}) {
    store.setPage(page)
    await fetchTransactions(filter)
  }

  return {
    transactions: computed(() => store.transactions),
    total: computed(() => store.total),
    page: computed(() => store.page),
    totalPages: computed(() => store.totalPages),
    loading,
    fetchTransactions,
    changePage,
  }
}
