import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { TransactionController } from '@/controllers'

const router = Router()
const transactionController = new TransactionController()

/**
 * @swagger
 * tags:
 *   name: Transactions
 *   description: Gestion des transactions
 */

router.get('/', authMiddleware, transactionController.getAll)
router.get('/:id', authMiddleware, transactionController.getById)
router.post('/', authMiddleware, transactionController.create)
router.put('/:id', authMiddleware, transactionController.update)
router.delete('/:id', authMiddleware, transactionController.delete)

export default router
