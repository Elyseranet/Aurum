import { Router } from 'express'
import authRoutes from './auth.route'
import accountRoutes from './account.route'
import transactionRoutes from './transaction.route'
import dashboardRoutes from './dashboard.route'
import expensesRoutes from './expenses.route'
import assetRoutes from './asset.route'
import subscriptionRoutes from './subscription.route'
import notificationRoutes from './notification.route'
import otpRoutes from './otp.route'
import userRoutes from './user.route'

const router = Router()

/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Authentification
 *   - name: Dashboard
 *     description: Tableau de bord
 *   - name: Accounts
 *     description: Comptes bancaires
 *   - name: Transactions
 *     description: Transactions
 *   - name: Expenses
 *     description: Analyse des dépenses
 *   - name: Assets
 *     description: Portefeuille d'investissements
 */

router.use('/auth', authRoutes)
router.use('/dashboard', dashboardRoutes)
router.use('/accounts', accountRoutes)
router.use('/transactions', transactionRoutes)
router.use('/expenses', expensesRoutes)
router.use('/assets', assetRoutes)
router.use('/subscriptions', subscriptionRoutes)
router.use('/notifications', notificationRoutes)
router.use('/otp', otpRoutes)
router.use('/users', userRoutes)

export default router
