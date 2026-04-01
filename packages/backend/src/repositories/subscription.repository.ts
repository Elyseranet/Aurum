import { DatabaseConfig } from '@/configs'
import { Subscription } from '@/entities'
import { BILLING_CYCLE } from '@aurum/shared'

const MONTHLY_FACTOR: Record<BILLING_CYCLE, number> = {
  [BILLING_CYCLE.WEEKLY]: 52 / 12,
  [BILLING_CYCLE.MONTHLY]: 1,
  [BILLING_CYCLE.QUARTERLY]: 1 / 3,
  [BILLING_CYCLE.YEARLY]: 1 / 12,
}

export class SubscriptionRepository {
  private repository = DatabaseConfig.getRepository(Subscription)

  async findByUserId(userId: string, activeOnly = false): Promise<Subscription[]> {
    const where: Record<string, unknown> = { user: { id: userId } }
    if (activeOnly) where.isActive = true
    return this.repository.find({ where, order: { nextBillingDate: 'ASC' } })
  }

  async findById(id: string): Promise<Subscription | null> {
    return this.repository.findOne({ where: { id }, relations: ['user'] })
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Subscription | null> {
    return this.repository.findOne({ where: { id, user: { id: userId } } })
  }

  async create(data: Partial<Subscription>): Promise<Subscription> {
    const sub = this.repository.create(data)
    return this.repository.save(sub)
  }

  async update(id: string, data: Partial<Subscription>): Promise<Subscription | null> {
    await this.repository.update(id, data)
    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id)
    return (result.affected ?? 0) > 0
  }

  toMonthlyAmount(amount: number, cycle: BILLING_CYCLE): number {
    return amount * MONTHLY_FACTOR[cycle]
  }
}
