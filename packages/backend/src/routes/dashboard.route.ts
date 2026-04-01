import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { DashboardController } from '@/controllers'

const router = Router()
const dashboardController = new DashboardController()

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Données agrégées du tableau de bord
 */

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Résumé patrimonial
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 */
router.get('/', authMiddleware, dashboardController.getSummary)

export default router
