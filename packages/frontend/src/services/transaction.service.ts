import { BaseService } from './base.service'
import type { IApiResponse, ITransaction, ITransactionFilter } from '@shared/interfaces'
import type { TPaginatedResponse } from '@shared/types'

class TransactionService extends BaseService {
  constructor() {
    super('/transactions')
  }

  getAll(filter: ITransactionFilter = {}) {
    return this.get<IApiResponse<ITransaction[]>>('/', filter as Record<string, unknown>)
  }

  getById(id: string) {
    return this.get<IApiResponse<ITransaction>>(`/${id}`)
  }

  create(payload: Partial<ITransaction>) {
    return this.post<IApiResponse<ITransaction>>('/', payload)
  }

  update(id: string, payload: Partial<ITransaction>) {
    return this.put<IApiResponse<ITransaction>>(`/${id}`, payload)
  }

  delete(id: string) {
    return this.del<void>(`/${id}`)
  }
}

export const transactionService = new TransactionService()
