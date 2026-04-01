import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { AccountRepository, TransactionRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'
import { ACCOUNT_TYPE } from '@aurum/shared'

const accountRepository = new AccountRepository()
const transactionRepository = new TransactionRepository()

const ACCOUNT_TYPE_LABELS: Record<ACCOUNT_TYPE, string> = {
  [ACCOUNT_TYPE.CHECKING]: 'Courant',
  [ACCOUNT_TYPE.SAVINGS]: 'Épargne',
  [ACCOUNT_TYPE.INVESTMENT]: 'Investissement',
  [ACCOUNT_TYPE.CRYPTO]: 'Crypto',
  [ACCOUNT_TYPE.REAL_ESTATE]: 'Immobilier',
  [ACCOUNT_TYPE.LOAN]: 'Prêt',
  [ACCOUNT_TYPE.CREDIT_CARD]: 'Carte de crédit',
  [ACCOUNT_TYPE.OTHER]: 'Autre',
}

export class DashboardController {
  getSummary = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId

    const [accounts, { data: recentTransactions }] = await Promise.all([
      accountRepository.findByUserId(userId),
      transactionRepository.findByFilter(userId, { limit: 5, page: 1 }),
    ])

    const totalBalance = accounts.reduce((sum, a) => sum + Number(a.balance), 0)

    // Allocation par type de compte
    const byType: Record<string, { label: string; balance: number }> = {}
    for (const account of accounts) {
      if (!byType[account.type]) {
        byType[account.type] = { label: ACCOUNT_TYPE_LABELS[account.type], balance: 0 }
      }
      byType[account.type].balance += Number(account.balance)
    }

    const allocation = Object.entries(byType)
      .map(([type, { label, balance }]) => ({
        type,
        label,
        balance,
        percentage: totalBalance > 0 ? Math.round((balance / totalBalance) * 100) : 0,
      }))
      .sort((a, b) => b.balance - a.balance)

    // Évolution simulée sur 6 mois (à remplacer par une table de snapshots)
    const evolution = generateEvolution(totalBalance)

    res.json(
      ApiResponse.success({
        totalBalance,
        accountsCount: accounts.length,
        allocation,
        recentTransactions,
        evolution,
      })
    )
  }
}

function generateEvolution(currentBalance: number): Array<{ month: string; balance: number }> {
  const result = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const label = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })
    // Variation aléatoire ±5% par mois en remontant dans le temps
    const factor = 1 - (i * 0.02) + (Math.sin(i) * 0.03)
    result.push({ month: label, balance: Math.round(currentBalance * factor) })
  }
  return result
}
