import { defineStore } from 'pinia'

export const useUiStore = defineStore('ui', {
  state: () => ({
    sidebarOpen: true,
    theme: 'dark' as 'dark' | 'light',
    locale: 'fr' as string,
    toasts: [] as Array<{ id: string; message: string; type: 'success' | 'error' | 'warning' | 'info'; timeout?: number }>,
  }),

  actions: {
    toggleSidebar() {
      this.sidebarOpen = !this.sidebarOpen
    },

    toggleTheme() {
      this.theme = this.theme === 'dark' ? 'light' : 'dark'
      if (import.meta.client) {
        localStorage.setItem('aurum_theme', this.theme)
      }
    },

    setLocale(locale: string) {
      this.locale = locale
      if (import.meta.client) {
        localStorage.setItem('aurum_locale', locale)
      }
    },

    showToast(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', timeout = 4000) {
      const id = crypto.randomUUID()
      this.toasts.push({ id, message, type, timeout })
      setTimeout(() => this.dismissToast(id), timeout)
    },

    dismissToast(id: string) {
      this.toasts = this.toasts.filter((t) => t.id !== id)
    },

    loadFromStorage() {
      if (import.meta.client) {
        const theme = localStorage.getItem('aurum_theme') as 'dark' | 'light' | null
        if (theme) this.theme = theme
        const locale = localStorage.getItem('aurum_locale')
        if (locale) this.locale = locale
      }
    },
  },
})
