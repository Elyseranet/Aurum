import { Router } from 'express'
import { OtpController } from '@/controllers'

const router = Router()
const otpController = new OtpController()

/**
 * @swagger
 * tags:
 *   name: OTP
 *   description: Vérification OTP
 */

/**
 * @swagger
 * /otp/verify:
 *   post:
 *     summary: Vérifier le code OTP
 *     tags: [OTP]
 */
router.post('/verify', otpController.verify)

/**
 * @swagger
 * /otp/resend:
 *   post:
 *     summary: Renvoyer le code OTP
 *     tags: [OTP]
 */
router.post('/resend', otpController.resend)

export default router
