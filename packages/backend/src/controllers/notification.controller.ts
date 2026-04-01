import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { NotificationRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'

const notificationRepository = new NotificationRepository()

export class NotificationController {
  getAll = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const [notifications, unreadCount] = await Promise.all([
      notificationRepository.findByUserId(userId),
      notificationRepository.countUnread(userId),
    ])
    res.json(ApiResponse.success(notifications, { meta: { unreadCount } as never }))
  }

  markAllRead = async (req: IAuthRequest, res: Response): Promise<void> => {
    await notificationRepository.markAllRead(req.user!.userId)
    res.json(ApiResponse.success(null))
  }

  markOneRead = async (req: IAuthRequest, res: Response): Promise<void> => {
    await notificationRepository.markOneRead(req.params.id, req.user!.userId)
    res.json(ApiResponse.success(null))
  }

  deleteOne = async (req: IAuthRequest, res: Response): Promise<void> => {
    await notificationRepository.deleteById(req.params.id, req.user!.userId)
    res.status(204).send()
  }

  deleteAllRead = async (req: IAuthRequest, res: Response): Promise<void> => {
    await notificationRepository.deleteAllRead(req.user!.userId)
    res.status(204).send()
  }
}
