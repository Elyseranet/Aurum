import { DatabaseConfig } from '@/configs'
import { Transaction } from '@/entities'
import type { ITransactionFilter } from '@aurum/shared'

export class TransactionRepository {
  private repository = DatabaseConfig.getRepository(Transaction)

  async findByFilter(userId: string, filter: ITransactionFilter): Promise<{ data: Transaction[]; total: number }> {
    const query = this.repository
      .createQueryBuilder('transaction')
      .innerJoin('transaction.account', 'account')
      .innerJoin('account.user', 'user')
      .where('user.id = :userId', { userId })

    if (filter.accountId) query.andWhere('account.id = :accountId', { accountId: filter.accountId })
    if (filter.type) query.andWhere('transaction.type = :type', { type: filter.type })
    if (filter.from) query.andWhere('transaction.date >= :from', { from: filter.from })
    if (filter.to) query.andWhere('transaction.date <= :to', { to: filter.to })
    if (filter.categoryId) query.andWhere('transaction.categoryId = :categoryId', { categoryId: filter.categoryId })
    if (filter.search) query.andWhere('transaction.label LIKE :search', { search: `%${filter.search}%` })

    query.orderBy('transaction.date', 'DESC')

    const page = filter.page ?? 1
    const limit = filter.limit ?? 20
    query.skip((page - 1) * limit).take(limit)

    const [data, total] = await query.getManyAndCount()
    return { data, total }
  }

  async findById(id: string): Promise<Transaction | null> {
    return this.repository.findOne({ where: { id }, relations: ['account'] })
  }

  async create(transactionData: Partial<Transaction>): Promise<Transaction> {
    const transaction = this.repository.create(transactionData)
    return this.repository.save(transaction)
  }

  async update(id: string, transactionData: Partial<Transaction>): Promise<Transaction | null> {
    await this.repository.update(id, transactionData)
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id)
    return (result.affected ?? 0) > 0
  }
}
