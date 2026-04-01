import 'reflect-metadata'
import express, { Application } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import swaggerUi from 'swagger-ui-express'
import { DatabaseConfig } from '@/configs/database.config'
import { swaggerSpec } from '@/configs/swagger.config'
import routes from '@/routes'
import { errorHandler, notFoundHandler, logMiddleware } from '@/middlewares'

dotenv.config()

const app: Application = express()
const PORT = process.env.PORT || 4000

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Trop de requêtes depuis cette IP, veuillez réessayer plus tard.',
})

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
  })
)
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(morgan('dev'))
app.use('/api/', limiter)

if (process.env.ENABLE_REQUEST_LOGGER === 'true') {
  app.use(logMiddleware)
}

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() })
})

app.use(
  '/swagger',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Aurum API Documentation',
    swaggerOptions: { persistAuthorization: true, docExpansion: 'none', filter: true },
  })
)

app.get('/swagger.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json')
  res.send(swaggerSpec)
})

app.use('/api/v1', routes)

app.use(notFoundHandler)
app.use(errorHandler)

DatabaseConfig.initialize()
  .then(() => {
    console.log('✅ Database connected successfully')
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`)
      console.log(`🔗 API: http://localhost:${PORT}/api/v1`)
      console.log(`📚 Swagger: http://localhost:${PORT}/swagger`)
      console.log(`🏥 Health: http://localhost:${PORT}/health`)
    })
    server.timeout = 120000
    server.keepAliveTimeout = 120000
  })
  .catch((error) => {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  })

export default app
