import type { ASSET_CLASS } from '../enums/asset-class.enum'

export interface IAsset {
  id: string
  userId: string
  name: string
  class: ASSET_CLASS
  value: number
  currency: string
  quantity?: number
  unitPrice?: number
  ticker?: string
  isin?: string
  updatedAt: string
  createdAt: string
}

export interface IPatrimoineSnapshot {
  totalValue: number
  currency: string
  date: string
  breakdown: IAssetAllocation[]
}

export interface IAssetAllocation {
  class: ASSET_CLASS
  label: string
  value: number
  percentage: number
}
