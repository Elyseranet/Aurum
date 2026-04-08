import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { OTP_CHANNEL } from '@aurum/shared'
import { User } from './user.entity'

@Entity('otp_verification')
export class OtpVerification {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Index()
  @Column({ type: 'varchar', length: 36 })
  userId: string

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User

  @Column({ type: 'varchar', length: 255 })
  codeHash: string

  @Column({ type: 'enum', enum: OTP_CHANNEL })
  channel: OTP_CHANNEL

  @Column({ type: 'varchar', length: 255 })
  destination: string

  @Column({ type: 'timestamp' })
  expiresAt: Date

  @Column({ type: 'timestamp' })
  resendAt: Date

  @Column({ type: 'int', default: 0 })
  attempts: number

  @Column({ type: 'boolean', default: false })
  isUsed: boolean

  @CreateDateColumn()
  createdAt: Date
}
