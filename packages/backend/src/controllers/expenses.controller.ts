import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { TransactionRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'
import { TRANSACTION_TYPE } from '@aurum/shared'

const transactionRepository = new TransactionRepository()

export class ExpensesController {
  getSummary = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const { from, to, accountId } = req.query as Record<string, string>

    // Récupère toutes les transactions de la période (sans pagination)
    const { data: transactions } = await transactionRepository.findByFilter(userId, {
      from,
      to,
      accountId,
      limit: 1000,
      page: 1,
    })

    const totalDebit = transactions
      .filter((t) => t.type === TRANSACTION_TYPE.DEBIT || Number(t.amount) < 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0)

    const totalCredit = transactions
      .filter((t) => t.type === TRANSACTION_TYPE.CREDIT || Number(t.amount) > 0)
      .reduce((sum, t) => sum + Math.abs(Number(t.amount)), 0)

    // Regroupement par catégorie
    const categoryMap: Record<string, { label: string; total: number; count: number }> = {}
    for (const t of transactions) {
      if (t.type !== TRANSACTION_TYPE.DEBIT && Number(t.amount) >= 0) continue
      const key = t.categoryId ?? 'uncategorized'
      const label = t.categoryLabel ?? 'Non catégorisé'
      if (!categoryMap[key]) categoryMap[key] = { label, total: 0, count: 0 }
      categoryMap[key].total += Math.abs(Number(t.amount))
      categoryMap[key].count += 1
    }

    const byCategory = Object.entries(categoryMap)
      .map(([categoryId, { label, total, count }]) => ({
        categoryId,
        categoryLabel: label,
        total: Math.round(total * 100) / 100,
        count,
        percentage: totalDebit > 0 ? Math.round((total / totalDebit) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)

    res.json(
      ApiResponse.success({
        totalDebit: Math.round(totalDebit * 100) / 100,
        totalCredit: Math.round(totalCredit * 100) / 100,
        balance: Math.round((totalCredit - totalDebit) * 100) / 100,
        currency: 'EUR',
        period: { from: from ?? null, to: to ?? null },
        byCategory,
      })
    )
  }
}
