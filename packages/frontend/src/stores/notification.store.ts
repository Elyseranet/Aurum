import { defineStore } from 'pinia'
import type { INotification } from '@shared/interfaces'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [] as INotification[],
    unreadCount: 0,
    loading: false,
  }),

  getters: {
    unread: (state) => state.notifications.filter((n) => !n.isRead),
    hasUnread: (state) => state.unreadCount > 0,
  },

  actions: {
    setNotifications(notifications: INotification[], unreadCount: number) {
      this.notifications = notifications
      this.unreadCount = unreadCount
    },

    markRead(id: string) {
      const n = this.notifications.find((n) => n.id === id)
      if (n && !n.isRead) {
        n.isRead = true
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
    },

    markAllRead() {
      this.notifications.forEach((n) => { n.isRead = true })
      this.unreadCount = 0
    },

    removeOne(id: string) {
      const n = this.notifications.find((n) => n.id === id)
      if (n && !n.isRead) this.unreadCount = Math.max(0, this.unreadCount - 1)
      this.notifications = this.notifications.filter((n) => n.id !== id)
    },

    removeAllRead() {
      this.notifications = this.notifications.filter((n) => !n.isRead)
    },

    reset() {
      this.notifications = []
      this.unreadCount = 0
    },
  },
})
