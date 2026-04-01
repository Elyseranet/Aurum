import { BaseService } from './base.service'
import type { IApiResponse, IAsset, IPatrimoineSnapshot } from '@shared/interfaces'

class AssetService extends BaseService {
  constructor() {
    super('/assets')
  }

  getAll() {
    return this.get<IApiResponse<IAsset[]>>('/')
  }

  getPortfolio() {
    return this.get<IApiResponse<IPatrimoineSnapshot & { assets: IAsset[] }>>('/portfolio')
  }

  getById(id: string) {
    return this.get<IApiResponse<IAsset>>(`/${id}`)
  }

  create(data: Omit<IAsset, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    return this.post<IApiResponse<IAsset>>('/', data as never)
  }

  update(id: string, data: Partial<IAsset>) {
    return this.put<IApiResponse<IAsset>>(`/${id}`, data as never)
  }

  remove(id: string) {
    return this.delete<void>(`/${id}`)
  }
}

export const assetService = new AssetService()
