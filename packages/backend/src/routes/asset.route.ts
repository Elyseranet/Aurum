import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { AssetController } from '@/controllers'

const router = Router()
const assetController = new AssetController()

/**
 * @swagger
 * tags:
 *   name: Assets
 *   description: Gestion du portefeuille d'investissements
 */

router.get('/', authMiddleware, assetController.getAll)
router.get('/portfolio', authMiddleware, assetController.getPortfolio)
router.get('/:id', authMiddleware, assetController.getById)
router.post('/', authMiddleware, assetController.create)
router.put('/:id', authMiddleware, assetController.update)
router.delete('/:id', authMiddleware, assetController.delete)

export default router
