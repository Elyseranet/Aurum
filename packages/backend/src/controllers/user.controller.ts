import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { ApiResponse } from '@/classes'
import { UserRepository } from '@/repositories'

const userRepository = new UserRepository()

export class UserController {
  updateProfile = async (req: Request & { user?: { userId: string } }, res: Response): Promise<void> => {
    const userId = req.user?.userId
    if (!userId) { res.status(401).json(ApiResponse.unauthorized()); return }

    const { firstName, lastName, phone } = req.body
    if (!firstName || !lastName) {
      res.status(400).json(ApiResponse.badRequest('Prénom et nom requis'))
      return
    }

    const updated = await userRepository.update(userId, { firstName, lastName, phone: phone || null })
    if (!updated) { res.status(404).json(ApiResponse.notFound('User')); return }

    res.json(ApiResponse.success({
      id: updated.id,
      email: updated.email,
      phone: updated.phone,
      firstName: updated.firstName,
      lastName: updated.lastName,
      plan: updated.plan,
      isVerified: updated.isVerified,
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    }))
  }

  changePassword = async (req: Request & { user?: { userId: string } }, res: Response): Promise<void> => {
    const userId = req.user?.userId
    if (!userId) { res.status(401).json(ApiResponse.unauthorized()); return }

    const { currentPassword, newPassword } = req.body
    if (!currentPassword || !newPassword) {
      res.status(400).json(ApiResponse.badRequest('Mot de passe actuel et nouveau requis'))
      return
    }

    if (newPassword.length < 8) {
      res.status(400).json(ApiResponse.badRequest('Le nouveau mot de passe doit faire au moins 8 caractères'))
      return
    }

    const user = await userRepository.findByEmail(
      (await userRepository.findById(userId))?.email ?? ''
    )
    if (!user) { res.status(404).json(ApiResponse.notFound('User')); return }

    const isValid = await bcrypt.compare(currentPassword, user.password)
    if (!isValid) {
      res.status(400).json(ApiResponse.error({ statusCode: 400, message: 'Mot de passe actuel incorrect', code: 'WRONG_PASSWORD' }))
      return
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12)
    await userRepository.update(userId, { password: hashedPassword })

    res.json(ApiResponse.success(null))
  }
}
