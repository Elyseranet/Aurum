import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { ExpensesController } from '@/controllers'

const router = Router()
const expensesController = new ExpensesController()

/**
 * @swagger
 * tags:
 *   name: Expenses
 *   description: Analyse des dépenses
 */

/**
 * @swagger
 * /expenses/summary:
 *   get:
 *     summary: Résumé des dépenses par catégorie
 *     tags: [Expenses]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: to
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: accountId
 *         schema: { type: string }
 */
router.get('/summary', authMiddleware, expensesController.getSummary)

export default router
