import { MoreThan } from 'typeorm'
import { DatabaseConfig } from '@/configs'
import { OtpVerification } from '@/entities'

export class OtpVerificationRepository {
  private repository = DatabaseConfig.getRepository(OtpVerification)

  async create(data: Partial<OtpVerification>): Promise<OtpVerification> {
    const otp = this.repository.create(data)
    return this.repository.save(otp)
  }

  async findActiveByUserId(userId: string): Promise<OtpVerification | null> {
    return this.repository.findOne({
      where: { userId, isUsed: false, expiresAt: MoreThan(new Date()) },
      order: { createdAt: 'DESC' },
    })
  }

  async invalidateAllForUser(userId: string): Promise<void> {
    await this.repository.update({ userId, isUsed: false }, { isUsed: true })
  }

  async incrementAttempts(id: string): Promise<void> {
    await this.repository.increment({ id }, 'attempts', 1)
  }

  async markUsed(id: string): Promise<void> {
    await this.repository.update(id, { isUsed: true })
  }
}
