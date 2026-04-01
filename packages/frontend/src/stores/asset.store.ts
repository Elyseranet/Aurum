import { defineStore } from 'pinia'
import type { IAsset, IAssetAllocation } from '@shared/interfaces'

export const useAssetStore = defineStore('asset', {
  state: () => ({
    assets: [] as IAsset[],
    totalValue: 0,
    breakdown: [] as IAssetAllocation[],
    loading: false,
    error: null as string | null,
  }),

  getters: {
    byClass: (state) => (cls: string) => state.assets.filter((a) => a.class === cls),
    count: (state) => state.assets.length,
  },

  actions: {
    setPortfolio(assets: IAsset[], totalValue: number, breakdown: IAssetAllocation[]) {
      this.assets = assets
      this.totalValue = totalValue
      this.breakdown = breakdown
    },

    upsertAsset(asset: IAsset) {
      const index = this.assets.findIndex((a) => a.id === asset.id)
      if (index >= 0) {
        this.assets[index] = asset
      } else {
        this.assets.push(asset)
      }
    },

    removeAsset(id: string) {
      this.assets = this.assets.filter((a) => a.id !== id)
    },

    reset() {
      this.assets = []
      this.totalValue = 0
      this.breakdown = []
      this.error = null
    },
  },
})
