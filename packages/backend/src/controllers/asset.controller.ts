import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { AssetRepository } from '@/repositories'
import { ASSET_CLASS } from '@aurum/shared'
import type { IAuthRequest } from '@/types'

const assetRepository = new AssetRepository()

const ASSET_CLASS_LABELS: Record<ASSET_CLASS, string> = {
  [ASSET_CLASS.EQUITIES]: 'Actions',
  [ASSET_CLASS.BONDS]: 'Obligations',
  [ASSET_CLASS.REAL_ESTATE]: 'Immobilier',
  [ASSET_CLASS.CRYPTO]: 'Crypto',
  [ASSET_CLASS.CASH]: 'Liquidités',
  [ASSET_CLASS.COMMODITIES]: 'Matières premières',
  [ASSET_CLASS.PRIVATE_EQUITY]: 'Private Equity',
  [ASSET_CLASS.OTHER]: 'Autre',
}

export class AssetController {
  getAll = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const assets = await assetRepository.findByUserId(userId)
    const totalValue = await assetRepository.getTotalValueByUserId(userId)
    res.json(ApiResponse.success(assets, { meta: { totalValue } as never }))
  }

  getPortfolio = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const [assets, byClass] = await Promise.all([
      assetRepository.findByUserId(userId),
      assetRepository.getValueByClass(userId),
    ])

    const totalValue = byClass.reduce((sum, r) => sum + r.total, 0)
    const breakdown = byClass.map((r) => ({
      class: r.class,
      label: ASSET_CLASS_LABELS[r.class] ?? r.class,
      value: r.total,
      percentage: totalValue > 0 ? Math.round((r.total / totalValue) * 1000) / 10 : 0,
    }))

    res.json(ApiResponse.success({ totalValue, currency: 'EUR', assets, breakdown }))
  }

  getById = async (req: IAuthRequest, res: Response): Promise<void> => {
    const asset = await assetRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!asset) { res.status(404).json(ApiResponse.notFound('Asset')); return }
    res.json(ApiResponse.success(asset))
  }

  create = async (req: IAuthRequest, res: Response): Promise<void> => {
    const { name, class: assetClass, value, currency, quantity, unitPrice, ticker, isin } = req.body
    if (!name || !assetClass || value === undefined) {
      res.status(400).json(ApiResponse.badRequest('name, class et value sont requis'))
      return
    }
    const asset = await assetRepository.create({
      name,
      class: assetClass,
      value,
      currency: currency ?? 'EUR',
      quantity: quantity ?? null,
      unitPrice: unitPrice ?? null,
      ticker: ticker ?? null,
      isin: isin ?? null,
      user: { id: req.user!.userId } as never,
    })
    res.status(201).json(ApiResponse.created(asset))
  }

  update = async (req: IAuthRequest, res: Response): Promise<void> => {
    const asset = await assetRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!asset) { res.status(404).json(ApiResponse.notFound('Asset')); return }
    const updated = await assetRepository.update(req.params.id, req.body)
    res.json(ApiResponse.success(updated))
  }

  delete = async (req: IAuthRequest, res: Response): Promise<void> => {
    const asset = await assetRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!asset) { res.status(404).json(ApiResponse.notFound('Asset')); return }
    await assetRepository.delete(req.params.id)
    res.status(204).send()
  }
}
