import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { NotificationController } from '@/controllers'

const router = Router()
const notificationController = new NotificationController()

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Notifications in-app
 */

router.get('/', authMiddleware, notificationController.getAll)
router.patch('/read-all', authMiddleware, notificationController.markAllRead)
router.patch('/:id/read', authMiddleware, notificationController.markOneRead)
router.delete('/read', authMiddleware, notificationController.deleteAllRead)
router.delete('/:id', authMiddleware, notificationController.deleteOne)

export default router
