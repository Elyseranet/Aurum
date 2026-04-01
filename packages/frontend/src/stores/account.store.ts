import { defineStore } from 'pinia'
import type { IAccount } from '@shared/interfaces/account.interface'

export const useAccountStore = defineStore('account', {
  state: () => ({
    accounts: [] as IAccount[],
    totalBalance: 0,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    activeAccounts: (state) => state.accounts.filter((a) => a.isActive),
    byType: (state) => (type: string) => state.accounts.filter((a) => a.type === type),
  },

  actions: {
    setAccounts(accounts: IAccount[], totalBalance: number) {
      this.accounts = accounts
      this.totalBalance = totalBalance
    },

    upsertAccount(account: IAccount) {
      const index = this.accounts.findIndex((a) => a.id === account.id)
      if (index >= 0) {
        this.accounts[index] = account
      } else {
        this.accounts.push(account)
      }
    },

    removeAccount(id: string) {
      this.accounts = this.accounts.filter((a) => a.id !== id)
    },

    reset() {
      this.accounts = []
      this.totalBalance = 0
      this.error = null
    },
  },
})
