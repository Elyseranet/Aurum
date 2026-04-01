import { ofetch, type FetchOptions } from 'ofetch'

export class BaseService {
  protected readonly baseURL: string

  constructor(path: string) {
    const config = useRuntimeConfig()
    this.baseURL = `${config.public.apiBase}${path}`
  }

  protected fetch<T>(url: string, options: FetchOptions = {}): Promise<T> {
    const authStore = useAuthStore()
    return ofetch<T>(url, {
      baseURL: this.baseURL,
      credentials: 'include',
      headers: {
        ...(authStore.token ? { Authorization: `Bearer ${authStore.token}` } : {}),
        ...((options.headers as Record<string, string>) ?? {}),
      },
      ...options,
      onResponseError: async ({ response }) => {
        if (response.status === 401) {
          authStore.logout()
          await navigateTo('/auth/login')
        }
      },
    })
  }

  protected get<T>(url: string, query?: Record<string, unknown>): Promise<T> {
    return this.fetch<T>(url, { method: 'GET', query })
  }

  protected post<T>(url: string, body?: unknown): Promise<T> {
    return this.fetch<T>(url, { method: 'POST', body })
  }

  protected put<T>(url: string, body?: unknown): Promise<T> {
    return this.fetch<T>(url, { method: 'PUT', body })
  }

  protected patch<T>(url: string, body?: unknown): Promise<T> {
    return this.fetch<T>(url, { method: 'PATCH', body })
  }

  protected delete<T>(url: string): Promise<T> {
    return this.fetch<T>(url, { method: 'DELETE' })
  }

  protected del<T>(url: string): Promise<T> {
    return this.fetch<T>(url, { method: 'DELETE' })
  }
}
