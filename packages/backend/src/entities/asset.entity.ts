import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'
import { ASSET_CLASS } from '@aurum/shared'
import { User } from '@/entities'

@Entity('asset')
export class Asset {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column({ type: 'varchar', length: 255 })
  name: string

  @Column({ type: 'enum', enum: ASSET_CLASS, default: ASSET_CLASS.OTHER })
  class: ASSET_CLASS

  @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
  value: number

  @Column({ type: 'varchar', length: 3, default: 'EUR' })
  currency: string

  @Column({ type: 'decimal', precision: 15, scale: 6, nullable: true })
  quantity: number | null

  @Column({ type: 'decimal', precision: 15, scale: 6, nullable: true })
  unitPrice: number | null

  @Column({ type: 'varchar', length: 20, nullable: true })
  ticker: string | null

  @Column({ type: 'varchar', length: 12, nullable: true })
  isin: string | null

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user: User

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
