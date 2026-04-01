import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { SubscriptionRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'

const subscriptionRepository = new SubscriptionRepository()

export class SubscriptionController {
  getSummary = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const subscriptions = await subscriptionRepository.findByUserId(userId, true)

    const totalMonthly = subscriptions.reduce((sum, s) => {
      return sum + subscriptionRepository.toMonthlyAmount(Number(s.amount), s.billingCycle)
    }, 0)

    res.json(ApiResponse.success({
      totalMonthly: Math.round(totalMonthly * 100) / 100,
      totalYearly: Math.round(totalMonthly * 12 * 100) / 100,
      currency: 'EUR',
      count: subscriptions.length,
      subscriptions,
    }))
  }

  getAll = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const subscriptions = await subscriptionRepository.findByUserId(userId)
    res.json(ApiResponse.success(subscriptions))
  }

  getById = async (req: IAuthRequest, res: Response): Promise<void> => {
    const sub = await subscriptionRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!sub) { res.status(404).json(ApiResponse.notFound('Subscription')); return }
    res.json(ApiResponse.success(sub))
  }

  create = async (req: IAuthRequest, res: Response): Promise<void> => {
    const { name, amount, billingCycle, nextBillingDate, currency, description, category, logo } = req.body
    if (!name || amount === undefined || !billingCycle || !nextBillingDate) {
      res.status(400).json(ApiResponse.badRequest('name, amount, billingCycle et nextBillingDate sont requis'))
      return
    }
    const sub = await subscriptionRepository.create({
      name,
      amount,
      billingCycle,
      nextBillingDate,
      currency: currency ?? 'EUR',
      description: description ?? null,
      category: category ?? null,
      logo: logo ?? null,
      isActive: true,
      user: { id: req.user!.userId } as never,
    })
    res.status(201).json(ApiResponse.created(sub))
  }

  update = async (req: IAuthRequest, res: Response): Promise<void> => {
    const sub = await subscriptionRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!sub) { res.status(404).json(ApiResponse.notFound('Subscription')); return }
    const updated = await subscriptionRepository.update(req.params.id, req.body)
    res.json(ApiResponse.success(updated))
  }

  delete = async (req: IAuthRequest, res: Response): Promise<void> => {
    const sub = await subscriptionRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!sub) { res.status(404).json(ApiResponse.notFound('Subscription')); return }
    await subscriptionRepository.delete(req.params.id)
    res.status(204).send()
  }
}
