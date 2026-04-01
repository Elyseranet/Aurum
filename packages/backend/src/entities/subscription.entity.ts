import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { BILLING_CYCLE } from '@aurum/shared'
import { User } from '@/entities'

@Entity('subscription')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number

  @Column({ type: 'varchar', length: 3, default: 'EUR' })
  currency: string

  @Column({ type: 'enum', enum: BILLING_CYCLE, default: BILLING_CYCLE.MONTHLY })
  billingCycle: BILLING_CYCLE

  @Column({ type: 'date' })
  nextBillingDate: string

  @Column({ type: 'boolean', default: true })
  isActive: boolean

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string | null

  @Column({ type: 'varchar', length: 500, nullable: true })
  logo: string | null

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
