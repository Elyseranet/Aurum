import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { TRANSACTION_TYPE } from '@aurum/shared'
import { Account } from '@/entities'

@Entity('transaction')
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'varchar', length: 255, nullable: true })
  externalId: string | null

  @Column({ type: 'varchar', length: 500 })
  label: string

  @Column({ type: 'decimal', precision: 15, scale: 2 })
  amount: number

  @Column({ type: 'varchar', length: 3, default: 'EUR' })
  currency: string

  @Column({ type: 'enum', enum: TRANSACTION_TYPE, default: TRANSACTION_TYPE.DEBIT })
  type: TRANSACTION_TYPE

  @Column({ type: 'varchar', length: 100, nullable: true })
  categoryId: string | null

  @Column({ type: 'varchar', length: 255, nullable: true })
  categoryLabel: string | null

  @Column({ type: 'date' })
  date: Date

  @Column({ type: 'date', nullable: true })
  valueDate: Date | null

  @Column({ type: 'text', nullable: true })
  note: string | null

  @ManyToOne(() => Account, (account) => account.transactions, { onDelete: 'CASCADE' })
  account: Account

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
