import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { ApiResponse } from '@/classes'
import { UserRepository } from '@/repositories'
import { OtpVerificationRepository } from '@/repositories'
import {
  signAuthToken,
  signOtpToken,
  generateOtpCode,
  maskEmail,
  maskPhone,
  emailService,
  smsService,
} from '@/utils'
import { OTP_CHANNEL } from '@aurum/shared'

const userRepository = new UserRepository()
const otpVerificationRepository = new OtpVerificationRepository()

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

function serializeUser(user: Awaited<ReturnType<typeof userRepository.findById>>) {
  if (!user) return null
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    firstName: user.firstName,
    lastName: user.lastName,
    plan: user.plan,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export class AuthController {
  register = async (req: Request, res: Response): Promise<void> => {
    const { email, password, firstName, lastName, phone } = req.body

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
    const user = await userRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone: phone || null,
      isVerified: false,
    })

    const channel: OTP_CHANNEL = phone ? OTP_CHANNEL.PHONE : OTP_CHANNEL.EMAIL
    const destination = channel === OTP_CHANNEL.PHONE ? maskPhone(phone) : maskEmail(email)
    const rawCode = generateOtpCode()
    const codeHash = await bcrypt.hash(rawCode, 10)

    const now = new Date()
    await otpVerificationRepository.invalidateAllForUser(user.id)
    await otpVerificationRepository.create({
      userId: user.id,
      codeHash,
      channel,
      destination,
      expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
      resendAt: new Date(now.getTime() + 60 * 1000),
    })

    if (channel === OTP_CHANNEL.PHONE) {
      await smsService.sendOtp(phone, rawCode)
    } else {
      await emailService.sendOtp(email, rawCode)
    }

    const registrationToken = await signOtpToken(user.id)

    res.status(201).json(
      ApiResponse.created({ registrationToken, channel, destination })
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

    if (!user.isVerified) {
      const channel: OTP_CHANNEL = user.phone ? OTP_CHANNEL.PHONE : OTP_CHANNEL.EMAIL
      const destination = channel === OTP_CHANNEL.PHONE ? maskPhone(user.phone!) : maskEmail(user.email)
      const rawCode = generateOtpCode()
      const codeHash = await bcrypt.hash(rawCode, 10)
      const now = new Date()

      await otpVerificationRepository.invalidateAllForUser(user.id)
      await otpVerificationRepository.create({
        userId: user.id,
        codeHash,
        channel,
        destination,
        expiresAt: new Date(now.getTime() + 10 * 60 * 1000),
        resendAt: new Date(now.getTime() + 60 * 1000),
      })

      if (channel === OTP_CHANNEL.PHONE) {
        await smsService.sendOtp(user.phone!, rawCode)
      } else {
        await emailService.sendOtp(user.email, rawCode)
      }

      const registrationToken = await signOtpToken(user.id)
      res.status(403).json(
        new ApiResponse(403)
          .withData({ registrationToken, channel, destination })
          .withErrors([{ code: 'EMAIL_NOT_VERIFIED', httpCode: 403, message: 'Compte non vérifié' }])
          .build()
      )
      return
    }

    const token = await signAuthToken({ sub: user.id, email: user.email })
    res.cookie('auth_token', token, COOKIE_OPTIONS)
    res.json(ApiResponse.success({ user: serializeUser(user), token }))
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

    res.json(ApiResponse.success(serializeUser(user)))
  }
}
