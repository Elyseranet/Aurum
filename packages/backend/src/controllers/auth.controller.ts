import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { ApiResponse } from '@/classes'
import { UserRepository } from '@/repositories'
import { signAuthToken } from '@/utils'

const userRepository = new UserRepository()

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

export class AuthController {
  register = async (req: Request, res: Response): Promise<void> => {
    const { email, password, firstName, lastName } = req.body

    if (!email || !password || !firstName || !lastName) {
      res.status(400).json(ApiResponse.badRequest('Tous les champs sont requis'))
      return
    }

    const existing = await userRepository.findByEmail(email)
    if (existing) {
      res.status(409).json(ApiResponse.error({ statusCode: 409, message: 'Email déjà utilisé', code: 'EMAIL_TAKEN' }))
      return
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const user = await userRepository.create({ email, password: hashedPassword, firstName, lastName })
    const token = await signAuthToken({ sub: user.id, email: user.email })

    res.cookie('auth_token', token, COOKIE_OPTIONS)
    res.status(201).json(
      ApiResponse.created({
        user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, plan: user.plan, createdAt: user.createdAt, updatedAt: user.updatedAt },
        token,
      })
    )
  }

  login = async (req: Request, res: Response): Promise<void> => {
    const { email, password } = req.body

    if (!email || !password) {
      res.status(400).json(ApiResponse.badRequest('Email et mot de passe requis'))
      return
    }

    const user = await userRepository.findByEmail(email)
    if (!user) {
      res.status(401).json(ApiResponse.unauthorized('Identifiants invalides'))
      return
    }

    const isValid = await bcrypt.compare(password, user.password)
    if (!isValid) {
      res.status(401).json(ApiResponse.unauthorized('Identifiants invalides'))
      return
    }

    const token = await signAuthToken({ sub: user.id, email: user.email })

    res.cookie('auth_token', token, COOKIE_OPTIONS)
    res.json(
      ApiResponse.success({
        user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, plan: user.plan, createdAt: user.createdAt, updatedAt: user.updatedAt },
        token,
      })
    )
  }

  logout = (_req: Request, res: Response): void => {
    res.clearCookie('auth_token')
    res.json(ApiResponse.success(null))
  }

  me = async (req: Request & { user?: { userId: string } }, res: Response): Promise<void> => {
    const userId = req.user?.userId
    if (!userId) { res.status(401).json(ApiResponse.unauthorized()); return }

    const user = await userRepository.findById(userId)
    if (!user) { res.status(404).json(ApiResponse.notFound('User')); return }

    res.json(
      ApiResponse.success({ id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, plan: user.plan, createdAt: user.createdAt, updatedAt: user.updatedAt })
    )
  }
}
