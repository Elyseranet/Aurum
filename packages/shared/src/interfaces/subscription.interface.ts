import type { BILLING_CYCLE } from '../enums/billing-cycle.enum'

export interface ISubscription {
  id: string
  userId: string
  name: string
  description?: string
  amount: number
  currency: string
  billingCycle: BILLING_CYCLE
  nextBillingDate: string
  isActive: boolean
  category?: string
  logo?: string
  createdAt: string
  updatedAt: string
}

export interface ISubscriptionSummary {
  totalMonthly: number
  totalYearly: number
  currency: string
  count: number
  subscriptions: ISubscription[]
}
