import type { SUBSCRIPTION_PLAN } from '../enums/subscription-plan.enum'
import type { OTP_CHANNEL } from '../enums/otp-channel.enum'

export interface IUser {
  id: string
  email: string
  phone?: string
  firstName: string
  lastName: string
  plan: SUBSCRIPTION_PLAN
  isVerified: boolean
  createdAt: string
  updatedAt: string
}

export interface ILoginPayload {
  email: string
  password: string
}

export interface IRegisterPayload {
  email: string
  password: string
  confirmPassword?: string
  firstName: string
  lastName: string
  phone?: string
}

export interface IAuthResponse {
  user: IUser
  token: string
}

export interface IRegistrationPendingResponse {
  registrationToken: string
  channel: OTP_CHANNEL
  destination: string
}

export interface IOtpVerifyPayload {
  registrationToken: string
  code: string
}

export interface IOtpResendPayload {
  registrationToken: string
}
