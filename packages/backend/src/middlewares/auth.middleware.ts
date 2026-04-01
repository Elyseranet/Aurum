import type { Response, NextFunction } from 'express'
import { ApiResponse } from '@/classes'
import { verifyAuthToken } from '@/utils'
import type { IAuthRequest } from '@/types'

export async function authMiddleware(
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let token = req.cookies?.auth_token

    if (!token) {
      const authHeader = req.headers.authorization
      if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.substring(7)
      }
    }

    if (!token) {
      res.status(401).json(
        ApiResponse.error({
          statusCode: 401,
          message: 'Non authentifié — token manquant',
          code: 'NOT_AUTHENTICATED',
        })
      )
      return
    }

    const payload = await verifyAuthToken(token)
    req.user = { userId: payload.sub, email: payload.email }
    next()
  } catch {
    res.clearCookie('auth_token')
    res.status(401).json(
      ApiResponse.error({
        statusCode: 401,
        message: 'Token invalide ou expiré',
        code: 'NOT_AUTHENTICATED',
      })
    )
  }
}
