import { BaseService } from './base.service'
import type { IApiResponse, ISubscription, ISubscriptionSummary } from '@shared/interfaces'

class SubscriptionService extends BaseService {
  constructor() {
    super('/subscriptions')
  }

  getSummary() {
    return this.get<IApiResponse<ISubscriptionSummary>>('/summary')
  }

  getAll() {
    return this.get<IApiResponse<ISubscription[]>>('/')
  }

  create(data: Omit<ISubscription, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
    return this.post<IApiResponse<ISubscription>>('/', data as never)
  }

  update(id: string, data: Partial<ISubscription>) {
    return this.put<IApiResponse<ISubscription>>(`/${id}`, data as never)
  }

  remove(id: string) {
    return this.delete<void>(`/${id}`)
  }
}

export const subscriptionService = new SubscriptionService()
