import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { AccountRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'

const accountRepository = new AccountRepository()

export class AccountController {
  getAll = async (req: IAuthRequest, res: Response): Promise<void> => {
    const userId = req.user!.userId
    const accounts = await accountRepository.findByUserId(userId)
    const totalBalance = await accountRepository.getTotalBalanceByUserId(userId)
    res.json(ApiResponse.success(accounts, { meta: { totalBalance } as never }))
  }

  getById = async (req: IAuthRequest, res: Response): Promise<void> => {
    const account = await accountRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!account) { res.status(404).json(ApiResponse.notFound('Account')); return }
    res.json(ApiResponse.success(account))
  }

  create = async (req: IAuthRequest, res: Response): Promise<void> => {
    const { institutionName, name, type, balance, currency, iban } = req.body
    if (!institutionName || !name || !type) {
      res.status(400).json(ApiResponse.badRequest('institutionName, name et type sont requis'))
      return
    }
    const account = await accountRepository.create({
      institutionName,
      name,
      type,
      balance: balance ?? 0,
      currency: currency ?? 'EUR',
      iban: iban ?? null,
      user: { id: req.user!.userId } as never,
    })
    res.status(201).json(ApiResponse.created(account))
  }

  update = async (req: IAuthRequest, res: Response): Promise<void> => {
    const account = await accountRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!account) { res.status(404).json(ApiResponse.notFound('Account')); return }
    const updated = await accountRepository.update(req.params.id, req.body)
    res.json(ApiResponse.success(updated))
  }

  delete = async (req: IAuthRequest, res: Response): Promise<void> => {
    const account = await accountRepository.findByIdAndUserId(req.params.id, req.user!.userId)
    if (!account) { res.status(404).json(ApiResponse.notFound('Account')); return }
    await accountRepository.delete(req.params.id)
    res.status(204).send()
  }
}
