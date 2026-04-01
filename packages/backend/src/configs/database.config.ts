import { DataSource } from 'typeorm'
import 'reflect-metadata'

export const DatabaseConfig = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  username: process.env.DB_USER || 'aurum',
  password: process.env.DB_PASSWORD || 'aurum',
  database: process.env.DB_NAME || 'aurum_db',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: ['src/entities/**/*.entity.ts'],
  migrations: ['src/migrations/**/*.migration.ts'],
  subscribers: [],
})
