import swaggerJsdoc from 'swagger-jsdoc'

const swaggerOptions: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Aurum API',
      version: '1.0.0',
      description: 'API de gestion de patrimoine Aurum',
      contact: {
        name: 'Aurum Support',
        email: 'support@aurum.app',
      },
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:4000',
        description: 'Serveur de développement',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Authentification JWT via header Authorization',
        },
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'auth_token',
          description: 'Authentification JWT via cookie',
        },
      },
    },
  },
  apis: ['src/routes/**/*.route.ts'],
}

export const swaggerSpec = swaggerJsdoc(swaggerOptions)
