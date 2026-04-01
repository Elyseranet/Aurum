import { DatabaseConfig } from '@/configs'
import { Account } from '@/entities'

export class AccountRepository {
  private repository = DatabaseConfig.getRepository(Account)

  async findByUserId(userId: string): Promise<Account[]> {
    return this.repository.find({
      where: { user: { id: userId }, isActive: true },
      order: { createdAt: 'DESC' },
    })
  }

  async findById(id: string): Promise<Account | null> {
    return this.repository.findOne({ where: { id }, relations: ['user'] })
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Account | null> {
    return this.repository.findOne({ where: { id, user: { id: userId } } })
  }

  async create(accountData: Partial<Account>): Promise<Account> {
    const account = this.repository.create(accountData)
    return this.repository.save(account)
  }

  async update(id: string, accountData: Partial<Account>): Promise<Account | null> {
    await this.repository.update(id, accountData)
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id)
    return (result.affected ?? 0) > 0
  }

  async getTotalBalanceByUserId(userId: string): Promise<number> {
    const result = await this.repository
      .createQueryBuilder('account')
      .select('SUM(account.balance)', 'total')
      .where('account.user.id = :userId', { userId })
      .andWhere('account.isActive = true')
      .getRawOne<{ total: string }>()
    return parseFloat(result?.total ?? '0')
  }
}
