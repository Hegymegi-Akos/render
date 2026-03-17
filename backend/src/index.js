import express from 'express'
import cors from 'cors'
import swaggerJsdoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'
import { postsRouter } from './routes/posts.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Swagger konfiguráció
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Comment-Post API',
      version: '1.0.0',
      description: 'REST API posztok és hozzászólások kezeléséhez',
      contact: {
        name: 'API Support',
      },
    },
    servers: [
      {
        url: process.env.SERVER_URL || `http://localhost:${PORT}`,
        description: 'Szerver',
      },
    ],
    tags: [
      { name: 'Posts', description: 'Posztok kezelése' },
      { name: 'Comments', description: 'Hozzászólások kezelése' },
    ],
  },
  apis: ['./src/routes/*.js'],
}

const swaggerSpec = swaggerJsdoc(swaggerOptions)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Comment-Post API Docs',
}))

// JSON spec endpoint
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec)
})

// API útvonalak
app.use('/api/posts', postsRouter)

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`Backend fut: http://localhost:${PORT}`)
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`)
})
