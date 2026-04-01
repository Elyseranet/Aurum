export interface IApiMeta {
  pagination?: {
    page: number
    pageSize: number
    total: number
    pageCount: number
  }
  [key: string]: unknown
}

export interface IApiError {
  code?: string
  httpCode?: number
  message: string
  title?: string
  details?: unknown
  traceId?: string
  retryable?: boolean
}

export interface IApiStatus {
  code: number
  text: string
  success: boolean
  timestamp: string
}

export interface IApiResponse<T = unknown, M extends IApiMeta = IApiMeta> {
  status: IApiStatus
  data: T | null
  meta?: M
  errors?: IApiError[]
}
