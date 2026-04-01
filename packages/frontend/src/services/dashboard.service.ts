import { BaseService } from './base.service'
import type { IApiResponse } from '@shared/interfaces'

export interface IDashboardSummary {
  totalBalance: number
  accountsCount: number
  allocation: Array<{
    type: string
    label: string
    balance: number
    percentage: number
  }>
  recentTransactions: Array<{
    id: string
    label: string
    amount: number
    currency: string
    type: string
    date: string
    categoryLabel: string | null
  }>
  evolution: Array<{ month: string; balance: number }>
}

class DashboardService extends BaseService {
  constructor() {
    super('/dashboard')
  }

  getSummary() {
    return this.get<IApiResponse<IDashboardSummary>>('/')
  }
}

export const dashboardService = new DashboardService()
