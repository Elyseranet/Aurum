import { Router } from 'express'
import { authMiddleware } from '@/middlewares'
import { UserController } from '@/controllers'

const router = Router()
const userController = new UserController()

router.patch('/me', authMiddleware, userController.updateProfile)
router.put('/me/password', authMiddleware, userController.changePassword)

export default router
