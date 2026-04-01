import { BaseService } from './base.service'
import type { IApiResponse, IAccount, ICreateAccountPayload, IUpdateAccountPayload } from '@shared/interfaces'

class AccountService extends BaseService {
  constructor() {
    super('/accounts')
  }

  getAll() {
    return this.get<IApiResponse<IAccount[]>>('/')
  }

  getById(id: string) {
    return this.get<IApiResponse<IAccount>>(`/${id}`)
  }

  create(payload: ICreateAccountPayload) {
    return this.post<IApiResponse<IAccount>>('/', payload)
  }

  update(id: string, payload: IUpdateAccountPayload) {
    return this.put<IApiResponse<IAccount>>(`/${id}`, payload)
  }

  delete(id: string) {
    return this.del<void>(`/${id}`)
  }
}

export const accountService = new AccountService()
