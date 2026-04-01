import { Router } from 'express'
import authRoutes from './auth.route'
import accountRoutes from './account.route'
import transactionRoutes from './transaction.route'

const router = Router()

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentification
 *   - name: Accounts
 *     description: Comptes bancaires
 *   - name: Transactions
 *     description: Transactions
 */

router.use('/auth', authRoutes)
router.use('/accounts', accountRoutes)
router.use('/transactions', transactionRoutes)

export default router
