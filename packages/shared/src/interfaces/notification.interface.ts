import type { NOTIFICATION_TYPE } from '../enums/notification-type.enum'

export interface INotification {
  id: string
  userId: string
  type: NOTIFICATION_TYPE
  title: string
  message: string
  isRead: boolean
  link?: string
  createdAt: string
}
