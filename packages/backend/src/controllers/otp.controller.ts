import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { ApiResponse } from '@/classes'
import { UserRepository, OtpVerificationRepository } from '@/repositories'
import {
  signAuthToken,
  signOtpToken,
  verifyOtpToken,
  generateOtpCode,
  maskEmail,
  maskPhone,
  emailService,
  smsService,
} from '@/utils'
import { OTP_CHANNEL } from '@aurum/shared'

const userRepository = new UserRepository()
const otpVerificationRepository = new OtpVerificationRepository()

export class OtpController {
  verify = async (req: Request, res: Response): Promise<void> => {
    const { registrationToken, code } = req.body

    if (!registrationToken || !code) {
      res.status(400).json(ApiResponse.badRequest('Token et code requis'))
      return
    }

    let userId: string
    try {
      const payload = await verifyOtpToken(registrationToken)
      userId = payload.sub
    } catch {
      res.status(401).json(ApiResponse.unauthorized('Token invalide ou expiré'))
      return
    }

    const otp = await otpVerificationRepository.findActiveByUserId(userId)
    if (!otp) {
      res.status(404).json(ApiResponse.error({ statusCode: 404, message: 'Code expiré ou invalide', code: 'OTP_EXPIRED' }))
      return
    }

    if (otp.attempts >= 5) {
      res.status(429).json(ApiResponse.error({ statusCode: 429, message: 'Trop de tentatives', code: 'OTP_MAX_ATTEMPTS' }))
      return
    }

    await otpVerificationRepository.incrementAttempts(otp.id)

    const isValid = await bcrypt.compare(String(code), otp.codeHash)
    if (!isValid) {
      res.status(400).json(ApiResponse.error({ statusCode: 400, message: 'Code incorrect', code: 'OTP_INVALID' }))
      return
    }

    await otpVerificationRepository.markUsed(otp.id)
    await userRepository.update(userId, { isVerified: true })

    const user = await userRepository.findById(userId)
    if (!user) {
      res.status(404).json(ApiResponse.notFound('User'))
      return
    }

    const token = await signAuthToken({ sub: user.id, email: user.email })
    res.cookie('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json(ApiResponse.success({
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        firstName: user.firstName,
        lastName: user.lastName,
        plan: user.plan,
        isVerified: user.isVerified,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      token,
    }))
  }

  resend = async (req: Request, res: Response): Promise<void> => {
    const { registrationToken } = req.body

    if (!registrationToken) {
      res.status(400).json(ApiResponse.badRequest('Token requis'))
      return
    }

    let userId: string
    try {
      const payload = await verifyOtpToken(registrationToken)
      userId = payload.sub
    } catch {
      res.status(401).json(ApiResponse.unauthorized('Token invalide ou expiré'))
      return
    }

    const existing = await otpVerificationRepository.findActiveByUserId(userId)
    if (existing && existing.resendAt > new Date()) {
      const retryAfter = Math.ceil((existing.resendAt.getTime() - Date.now()) / 1000)
      res.status(429).json(
        ApiResponse.error({ statusCode: 429, message: `Patientez ${retryAfter}s avant de renvoyer`, code: 'RESEND_TOO_SOON', details: { retryAfter } })
      )
      return
    }

    const user = await userRepository.findById(userId)
    if (!user) {
      res.status(404).json(ApiResponse.notFound('User'))
      return
    }

    const channel: OTP_CHANNEL = user.phone ? OTP_CHANNEL.PHONE : OTP_CHANNEL.EMAIL
    const destination = channel === OTP_CHANNEL.PHONE ? maskPhone(user.phone!) : maskEmail(user.email)
    const rawCode = generateOtpCode()
    const codeHash = await bcrypt.hash(rawCode, 10)
    const now = new Date()

    await otpVerificationRepository.invalidateAllForUser(userId)
    const newOtp = await otpVerificationRepository.create({
      userId,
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

    const newRegistrationToken = await signOtpToken(userId)

    res.json(ApiResponse.success({
      registrationToken: newRegistrationToken,
      resendAt: newOtp.resendAt,
    }))
  }
}
