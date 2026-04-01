import type { IApiError, IApiMeta, IApiResponse } from '@aurum/shared'
import { HTTP_STATUS } from '@aurum/shared'
import { isSuccess, statusText } from '@/utils'

export default class ApiResponse<T = unknown, M extends IApiMeta = IApiMeta> {
  private response: IApiResponse<T, M>

  constructor(statusCode: number = HTTP_STATUS.OK) {
    this.response = {
      status: {
        code: statusCode,
        text: statusText(statusCode),
        success: isSuccess(statusCode),
        timestamp: new Date().toISOString(),
      },
      data: null,
    }
  }

  withData(data: T): this {
    this.response.data = data
    return this
  }

  withMeta(meta: Partial<M>): this {
    this.response.meta = meta as M
    return this
  }

  withErrors(errors: IApiError[]): this {
    this.response.errors = errors
    return this
  }

  build(): IApiResponse<T, M> {
    return this.response
  }

  static success<T = unknown, M extends IApiMeta = IApiMeta>(
    data: T,
    options?: { statusCode?: number; meta?: M }
  ): IApiResponse<T, M> {
    const code = options?.statusCode ?? HTTP_STATUS.OK
    return new ApiResponse<T, M>(code)
      .withData(data)
      .withMeta((options?.meta ?? {}) as Partial<M>)
      .build()
  }

  static created<T = unknown, M extends IApiMeta = IApiMeta>(
    data: T,
    meta?: M
  ): IApiResponse<T, M> {
    return new ApiResponse<T, M>(HTTP_STATUS.Created)
      .withData(data)
      .withMeta((meta ?? {}) as Partial<M>)
      .build()
  }

  static error(options: {
    statusCode?: number
    message: string
    code?: string
    details?: unknown
  }): IApiResponse<null> {
    const code = options.statusCode ?? HTTP_STATUS.InternalServerError
    return new ApiResponse<null>(code)
      .withErrors([
        {
          code: options.code,
          httpCode: code,
          message: options.message,
          details: options.details,
        },
      ])
      .build()
  }

  static notFound(resource = 'Resource'): IApiResponse<null> {
    return ApiResponse.error({
      statusCode: HTTP_STATUS.NotFound,
      message: `${resource} not found`,
      code: 'NOT_FOUND',
    })
  }

  static unauthorized(message = 'Non authentifié'): IApiResponse<null> {
    return ApiResponse.error({
      statusCode: HTTP_STATUS.Unauthorized,
      message,
      code: 'UNAUTHORIZED',
    })
  }

  static badRequest(message: string, details?: unknown): IApiResponse<null> {
    return ApiResponse.error({
      statusCode: HTTP_STATUS.BadRequest,
      message,
      code: 'BAD_REQUEST',
      details,
    })
  }
}
