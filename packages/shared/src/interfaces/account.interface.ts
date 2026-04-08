import type { ACCOUNT_TYPE } from '../enums/account-type.enum'

export interface IAccount {
  id: string
  userId: string
  externalId?: string
  institutionName: string
  institutionLogo?: string
  name: string
  type: ACCOUNT_TYPE
  balance: number
  currency: string
  iban?: string
  lastSyncedAt?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ICreateAccountPayload {
  institutionName: string
  name: string
  type: ACCOUNT_TYPE
  balance: number
  currency: string
  iban?: string
}

export interface IUpdateAccountPayload {
  name?: string
  institutionName?: string
  balance?: number
  currency?: string
  iban?: string
  isActive?: boolean
}
