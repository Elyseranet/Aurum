import { notificationService } from '~/services/notification.service'

export function useNotifications() {
  const store = useNotificationStore()
  const uiStore = useUiStore()

  async function fetchNotifications() {
    store.loading = true
    try {
      const res = await notificationService.getAll()
      const meta = (res as { meta?: { unreadCount?: number } }).meta
      store.setNotifications(res.data, meta?.unreadCount ?? 0)
    } catch {
      // silent
    } finally {
      store.loading = false
    }
  }

  async function markAllRead() {
    try {
      await notificationService.markAllRead()
      store.markAllRead()
    } catch {
      uiStore.showToast('Impossible de marquer comme lu', 'error')
    }
  }

  async function markOneRead(id: string) {
    try {
      await notificationService.markOneRead(id)
      store.markRead(id)
    } catch {
      // silent
    }
  }

  async function deleteOne(id: string) {
    try {
      await notificationService.deleteOne(id)
      store.removeOne(id)
    } catch {
      uiStore.showToast('Impossible de supprimer la notification', 'error')
    }
  }

  async function deleteAllRead() {
    try {
      await notificationService.deleteAllRead()
      store.removeAllRead()
    } catch {
      uiStore.showToast('Impossible de supprimer les notifications lues', 'error')
    }
  }

  return {
    notifications: computed(() => store.notifications),
    unreadCount: computed(() => store.unreadCount),
    hasUnread: computed(() => store.hasUnread),
    loading: computed(() => store.loading),
    fetchNotifications,
    markAllRead,
    markOneRead,
    deleteOne,
    deleteAllRead,
  }
}
