import { BaseService } from './base.service'
import type { IApiResponse, IExpenseSummary } from '@shared/interfaces'

class ExpensesService extends BaseService {
  constructor() {
    super('/expenses')
  }

  getSummary(params: { from?: string; to?: string; accountId?: string } = {}) {
    return this.get<IApiResponse<IExpenseSummary>>('/summary', params as Record<string, unknown>)
  }
}

export const expensesService = new ExpensesService()
