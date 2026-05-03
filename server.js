// Simple Express server for serving built React app
// Usage: pm2 start server.js or npm start (if added to package.json)

import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3000

// Serve static files from dist/
app.use(express.static(path.join(__dirname, 'dist'), {
  maxAge: '1y',
  etag: false,
}))

// config.json endpoint — always fresh
app.get('/config.json', (req, res) => {
  const cfgPath = path.join(__dirname, 'src', 'config.json')
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')

  fs.readFile(cfgPath, 'utf8', (err, data) => {
    if (err) {
      return res.status(404).json({ error: 'config.json not found' })
    }
    res.send(data)
  })
})

// SPA routing — all other routes → index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'), err => {
    if (err) {
      res.status(500).send('Error loading app')
    }
  })
})

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║  HyperliquidMonitor Running            ║
║  http://localhost:${PORT}                  ║
╚════════════════════════════════════════╝
  `)
})
