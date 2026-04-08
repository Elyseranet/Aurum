import { DataSource } from 'typeorm'
import 'reflect-metadata'
import dotenv from 'dotenv'
dotenv.config()
import { User } from '@/entities/user.entity'
import { Account } from '@/entities/account.entity'
import { Transaction } from '@/entities/transaction.entity'
import { Asset } from '@/entities/asset.entity'
import { Subscription } from '@/entities/subscription.entity'
import { Notification } from '@/entities/notification.entity'
import { OtpVerification } from '@/entities/otp-verification.entity'

export const DatabaseConfig = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 4306,
  username: process.env.DB_USER || 'aurum',
  password: process.env.DB_PASSWORD || 'aurum',
  database: process.env.DB_NAME || 'aurum_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Account, Transaction, Asset, Subscription, Notification, OtpVerification],
  migrations: ['src/migrations/**/*.migration.ts'],
  subscribers: [],
})
