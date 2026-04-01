import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { ACCOUNT_TYPE } from '@aurum/shared'
import { User, Transaction } from '@/entities'

@Entity('account')
export class Account {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'varchar', length: 255, nullable: true })
  externalId: string | null

  @Column({ type: 'varchar', length: 255 })
  institutionName: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  institutionLogo: string | null

  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'enum', enum: ACCOUNT_TYPE, default: ACCOUNT_TYPE.CHECKING })
  type: ACCOUNT_TYPE

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  balance: number

  @Column({ type: 'varchar', length: 3, default: 'EUR' })
  currency: string

  @Column({ type: 'varchar', length: 34, nullable: true })
  iban: string | null

  @Column({ type: 'timestamp', nullable: true })
  lastSyncedAt: Date | null

  @Column({ type: 'boolean', default: true })
  isActive: boolean

  @ManyToOne(() => User, (user) => user.accounts, { onDelete: 'CASCADE' })
  user: User

  @OneToMany(() => Transaction, (transaction) => transaction.account, { cascade: true })
  transactions: Transaction[]

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
