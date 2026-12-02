import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import mongoose from 'mongoose'
import eventsRouter from './routes/events.js'

const app = express()
const port = Number(process.env.PORT || 5000)
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus-events'

app.use(cors())
app.use(express.json())
app.use(morgan('dev'))
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/events', eventsRouter)

app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` })
})

app.use((error, _req, res, _next) => {
  console.error(error)
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: Object.values(error.errors)[0]?.message || 'Invalid event data' })
  }
  if (error.code === 11000) return res.status(409).json({ message: 'Duplicate record' })
  res.status(500).json({ message: 'An unexpected server error occurred' })
})

async function start() {
  await mongoose.connect(mongoUri)
  console.log(`MongoDB connected: ${mongoose.connection.host}`)
  app.listen(port, () => console.log(`Campus Events API running at http://localhost:${port}`))
}

start().catch((error) => {
  console.error('Unable to start the server:', error.message)
  process.exit(1)
})
