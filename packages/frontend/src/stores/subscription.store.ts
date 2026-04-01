import { defineStore } from 'pinia'
import type { ISubscription } from '@shared/interfaces'

export const useSubscriptionStore = defineStore('subscription', {
  state: () => ({
    subscriptions: [] as ISubscription[],
    totalMonthly: 0,
    totalYearly: 0,
    loading: false,
    error: null as string | null,
  }),

  getters: {
    active: (state) => state.subscriptions.filter((s) => s.isActive),
    count: (state) => state.subscriptions.length,
  },

  actions: {
    setSummary(subscriptions: ISubscription[], totalMonthly: number, totalYearly: number) {
      this.subscriptions = subscriptions
      this.totalMonthly = totalMonthly
      this.totalYearly = totalYearly
    },

    upsertSubscription(sub: ISubscription) {
      const index = this.subscriptions.findIndex((s) => s.id === sub.id)
      if (index >= 0) {
        this.subscriptions[index] = sub
      } else {
        this.subscriptions.push(sub)
      }
    },

    removeSubscription(id: string) {
      this.subscriptions = this.subscriptions.filter((s) => s.id !== id)
    },

    reset() {
      this.subscriptions = []
      this.totalMonthly = 0
      this.totalYearly = 0
      this.error = null
    },
  },
})
