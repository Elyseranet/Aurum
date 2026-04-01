import type { Request, Response, NextFunction } from 'express'
import { ApiResponse } from '@/classes'

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[ErrorHandler]', err)
  res.status(500).json(
    ApiResponse.error({
      statusCode: 500,
      message: err.message || 'Erreur interne du serveur',
      code: 'INTERNAL_ERROR',
    })
  )
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json(
    ApiResponse.error({
      statusCode: 404,
      message: 'Route introuvable',
      code: 'NOT_FOUND',
    })
  )
}
