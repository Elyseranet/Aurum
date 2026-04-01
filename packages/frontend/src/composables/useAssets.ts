import { assetService } from '~/services/asset.service'
import type { IAsset } from '@shared/interfaces'

export function useAssets() {
  const store = useAssetStore()
  const uiStore = useUiStore()

  async function fetchPortfolio() {
    store.loading = true
    try {
      const res = await assetService.getPortfolio()
      store.setPortfolio(res.data.assets, res.data.totalValue, res.data.breakdown)
    } catch {
      uiStore.showToast('Impossible de charger le portefeuille', 'error')
    } finally {
      store.loading = false
    }
  }

  async function createAsset(data: Omit<IAsset, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    try {
      const res = await assetService.create(data)
      store.upsertAsset(res.data)
      uiStore.showToast('Investissement ajouté', 'success')
      return res.data
    } catch {
      uiStore.showToast('Impossible d\'ajouter l\'investissement', 'error')
    }
  }

  async function updateAsset(id: string, data: Partial<IAsset>) {
    try {
      const res = await assetService.update(id, data)
      store.upsertAsset(res.data)
      uiStore.showToast('Investissement mis à jour', 'success')
      return res.data
    } catch {
      uiStore.showToast('Impossible de mettre à jour l\'investissement', 'error')
    }
  }

  async function deleteAsset(id: string) {
    try {
      await assetService.remove(id)
      store.removeAsset(id)
      uiStore.showToast('Investissement supprimé', 'success')
    } catch {
      uiStore.showToast('Impossible de supprimer l\'investissement', 'error')
    }
  }

  return {
    assets: computed(() => store.assets),
    totalValue: computed(() => store.totalValue),
    breakdown: computed(() => store.breakdown),
    loading: computed(() => store.loading),
    fetchPortfolio,
    createAsset,
    updateAsset,
    deleteAsset,
  }
}
