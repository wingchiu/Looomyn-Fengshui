import express from 'express'
import { corsMiddleware } from './middleware/cors.js'
import { errorHandler } from './middleware/errorHandler.js'
import { analyzeRouter } from './routes/analyze.js'

export function createApp() {
  const app = express()
  app.use(corsMiddleware)
  app.use(express.json({ limit: '15mb' }))

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  app.use('/api', analyzeRouter)
  app.use(errorHandler)

  return app
}
