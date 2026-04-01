import type { TRANSACTION_TYPE } from '../enums/transaction-type.enum'

export interface ITransaction {
  id: string
  accountId: string
  externalId?: string
  label: string
  amount: number
  currency: string
  type: TRANSACTION_TYPE
  categoryId?: string
  categoryLabel?: string
  date: string
  valueDate?: string
  note?: string
  createdAt: string
  updatedAt: string
}

export interface ITransactionFilter {
  accountId?: string
  from?: string
  to?: string
  type?: TRANSACTION_TYPE
  categoryId?: string
  search?: string
  page?: number
  limit?: number
}

export interface IExpenseSummary {
  totalDebit: number
  totalCredit: number
  balance: number
  currency: string
  period: { from: string; to: string }
  byCategory: IExpenseCategory[]
}

export interface IExpenseCategory {
  categoryId: string
  categoryLabel: string
  total: number
  count: number
  percentage: number
}
