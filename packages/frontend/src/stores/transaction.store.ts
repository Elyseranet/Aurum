import { defineStore } from 'pinia'
import type { ITransaction } from '@shared/interfaces'

export const useTransactionStore = defineStore('transaction', {
  state: () => ({
    transactions: [] as ITransaction[],
    total: 0,
    page: 1,
    limit: 20,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    totalPages: (state) => Math.ceil(state.total / state.limit),
  },

  actions: {
    setTransactions(transactions: ITransaction[], total: number) {
      this.transactions = transactions
      this.total = total
    },
    setPage(page: number) {
      this.page = page
    },
    reset() {
      this.transactions = []
      this.total = 0
      this.page = 1
      this.error = null
    },
  },
})
