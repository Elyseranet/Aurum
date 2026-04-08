import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { SUBSCRIPTION_PLAN } from '@aurum/shared'
import { Account } from '@/entities'

@Entity('user')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string

  @Column({ type: 'varchar', length: 20, nullable: true, default: null })
  phone: string | null

  @Column({ type: 'varchar', length: 255 })
  password: string

  @Column({ type: 'varchar', length: 100 })
  firstName: string

  @Column({ type: 'varchar', length: 100 })
  lastName: string

  @Column({
    type: 'enum',
    enum: SUBSCRIPTION_PLAN,
    default: SUBSCRIPTION_PLAN.FREE,
  })
  plan: SUBSCRIPTION_PLAN

  @Column({ type: 'boolean', default: false })
  isVerified: boolean

  @OneToMany(() => Account, (account) => account.user)
  accounts: Account[]

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
