import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { AccountController } from '@/controllers'

const router = Router()
const accountController = new AccountController()

/**
 * @swagger
 * tags:
 *   name: Accounts
 *   description: Gestion des comptes bancaires
 */

router.get('/', authMiddleware, accountController.getAll)
router.get('/:id', authMiddleware, accountController.getById)
router.post('/', authMiddleware, accountController.create)
router.put('/:id', authMiddleware, accountController.update)
router.delete('/:id', authMiddleware, accountController.delete)

export default router
