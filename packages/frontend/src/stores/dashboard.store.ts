import { defineStore } from 'pinia'
import type { IDashboardSummary } from '~/services/dashboard.service'

export const useDashboardStore = defineStore('dashboard', {
  state: () => ({
    summary: null as IDashboardSummary | null,
    loading: false,
    lastFetchedAt: null as number | null,
  }),

  getters: {
    isStale: (state) => {
      if (!state.lastFetchedAt) return true
      return Date.now() - state.lastFetchedAt > 5 * 60 * 1000 // 5 min cache
    },
  },

  actions: {
    setSummary(summary: IDashboardSummary) {
      this.summary = summary
      this.lastFetchedAt = Date.now()
    },
    reset() {
      this.summary = null
      this.lastFetchedAt = null
    },
  },
})
