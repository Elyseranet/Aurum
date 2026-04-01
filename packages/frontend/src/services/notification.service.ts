import { BaseService } from './base.service'
import type { IApiResponse, INotification } from '@shared/interfaces'

class NotificationService extends BaseService {
  constructor() {
    super('/notifications')
  }

  getAll() {
    return this.get<IApiResponse<INotification[]>>('/')
  }

  markAllRead() {
    return this.patch<IApiResponse<null>>('/read-all')
  }

  markOneRead(id: string) {
    return this.patch<IApiResponse<null>>(`/${id}/read`)
  }

  deleteOne(id: string) {
    return this.delete<void>(`/${id}`)
  }

  deleteAllRead() {
    return this.delete<void>('/read')
  }
}

export const notificationService = new NotificationService()
