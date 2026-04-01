import type { SUBSCRIPTION_PLAN } from '../enums/subscription-plan.enum'

export interface IUser {
  id: string
  email: string
  firstName: string
  lastName: string
  plan: SUBSCRIPTION_PLAN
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
  firstName: string
  lastName: string
}

export interface IAuthResponse {
  user: IUser
  token: string
}
