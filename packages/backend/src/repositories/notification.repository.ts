import { DatabaseConfig } from '@/configs'
import { Notification } from '@/entities'
import type { NOTIFICATION_TYPE } from '@aurum/shared'

export class NotificationRepository {
  private repository = DatabaseConfig.getRepository(Notification)

  async findByUserId(userId: string, limit = 50): Promise<Notification[]> {
    return this.repository.find({
      where: { user: { id: userId } },
      order: { createdAt: 'DESC' },
      take: limit,
    })
  }

  async countUnread(userId: string): Promise<number> {
    return this.repository.count({ where: { user: { id: userId }, isRead: false } })
  }

  async markAllRead(userId: string): Promise<void> {
    await this.repository.update(
      { user: { id: userId }, isRead: false },
      { isRead: true },
    )
  }

  async markOneRead(id: string, userId: string): Promise<void> {
    await this.repository.update({ id, user: { id: userId } }, { isRead: true })
  }

  async create(data: { userId: string; type: NOTIFICATION_TYPE; title: string; message: string; link?: string }): Promise<Notification> {
    const notification = this.repository.create({
      type: data.type,
      title: data.title,
      message: data.message,
      link: data.link ?? null,
      user: { id: data.userId } as never,
    })
    return this.repository.save(notification)
  }

  async deleteById(id: string, userId: string): Promise<boolean> {
    const result = await this.repository.delete({ id, user: { id: userId } })
    return (result.affected ?? 0) > 0
  }

  async deleteAllRead(userId: string): Promise<void> {
    await this.repository.delete({ user: { id: userId }, isRead: true })
  }
}
