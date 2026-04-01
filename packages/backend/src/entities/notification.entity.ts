import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'
import { NOTIFICATION_TYPE } from '@aurum/shared'
import { User } from '@/entities'

@Entity('notification')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'enum', enum: NOTIFICATION_TYPE, default: NOTIFICATION_TYPE.INFO })
  type: NOTIFICATION_TYPE

  @Column({ type: 'varchar', length: 255 })
  title: string

  @Column({ type: 'text' })
  message: string

  @Column({ type: 'boolean', default: false })
  isRead: boolean

  @Column({ type: 'varchar', length: 500, nullable: true })
  link: string | null

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User

  @CreateDateColumn()
  createdAt: Date
}
