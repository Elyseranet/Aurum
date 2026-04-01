import { defineStore } from 'pinia'
import type { IUser } from '@shared/interfaces/user.interface'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as IUser | null,
    token: null as string | null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
    fullName: (state) => state.user ? `${state.user.firstName} ${state.user.lastName}` : '',
  },

  actions: {
    setSession(user: IUser, token: string) {
      this.user = user
      this.token = token
      if (import.meta.client) {
        localStorage.setItem('aurum_token', token)
      }
    },

    logout() {
      this.user = null
      this.token = null
      if (import.meta.client) {
        localStorage.removeItem('aurum_token')
      }
    },

    loadFromStorage() {
      if (import.meta.client) {
        const token = localStorage.getItem('aurum_token')
        if (token) this.token = token
      }
    },
  },
})
