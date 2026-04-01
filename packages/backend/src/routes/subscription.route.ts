import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { SubscriptionController } from '@/controllers'

const router = Router()
const subscriptionController = new SubscriptionController()

/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: Gestion des abonnements récurrents
 */

router.get('/summary', authMiddleware, subscriptionController.getSummary)
router.get('/', authMiddleware, subscriptionController.getAll)
router.get('/:id', authMiddleware, subscriptionController.getById)
router.post('/', authMiddleware, subscriptionController.create)
router.put('/:id', authMiddleware, subscriptionController.update)
router.delete('/:id', authMiddleware, subscriptionController.delete)

export default router
