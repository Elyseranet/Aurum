import type { Response } from 'express'
import { ApiResponse } from '@/classes'
import { TransactionRepository } from '@/repositories'
import type { IAuthRequest } from '@/types'
import type { ITransactionFilter } from '@aurum/shared'

const transactionRepository = new TransactionRepository()

export class TransactionController {
  getAll = async (req: IAuthRequest, res: Response): Promise<void> => {
    const filter: ITransactionFilter = {
      accountId: req.query.accountId as string,
      from: req.query.from as string,
      to: req.query.to as string,
      type: req.query.type as never,
      search: req.query.search as string,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    }
    const { data, total } = await transactionRepository.findByFilter(req.user!.userId, filter)
    const page = filter.page ?? 1
    const limit = filter.limit ?? 20
    res.json(
      ApiResponse.success(data, {
        meta: {
          pagination: {
            page,
            pageSize: limit,
            total,
            pageCount: Math.ceil(total / limit),
          },
        } as never,
      })
    )
  }

  getById = async (req: IAuthRequest, res: Response): Promise<void> => {
    const transaction = await transactionRepository.findById(req.params.id)
    if (!transaction) { res.status(404).json(ApiResponse.notFound('Transaction')); return }
    res.json(ApiResponse.success(transaction))
  }

  create = async (req: IAuthRequest, res: Response): Promise<void> => {
    const { accountId, label, amount, currency, type, date, categoryId, categoryLabel, note } = req.body
    if (!accountId || !label || amount === undefined || !type || !date) {
      res.status(400).json(ApiResponse.badRequest('accountId, label, amount, type et date sont requis'))
      return
    }
    const transaction = await transactionRepository.create({
      account: { id: accountId } as never,
      label,
      amount,
      currency: currency ?? 'EUR',
      type,
      date,
      categoryId: categoryId ?? null,
      categoryLabel: categoryLabel ?? null,
      note: note ?? null,
    })
    res.status(201).json(ApiResponse.created(transaction))
  }

  update = async (req: IAuthRequest, res: Response): Promise<void> => {
    const transaction = await transactionRepository.findById(req.params.id)
    if (!transaction) { res.status(404).json(ApiResponse.notFound('Transaction')); return }
    const updated = await transactionRepository.update(req.params.id, req.body)
    res.json(ApiResponse.success(updated))
  }

  delete = async (req: IAuthRequest, res: Response): Promise<void> => {
    const transaction = await transactionRepository.findById(req.params.id)
    if (!transaction) { res.status(404).json(ApiResponse.notFound('Transaction')); return }
    await transactionRepository.delete(req.params.id)
    res.status(204).send()
  }
}
