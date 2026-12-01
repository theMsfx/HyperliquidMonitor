// Simple Express server for serving built React app
// Usage: pm2 start server.js or npm start (if added to package.json)
//
// Optional real access control: set BASIC_AUTH="user:pass" in env.
// (config.json "password" is only a UI lock — the file is public.)

import express from 'express'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 8051
const BASIC_AUTH = process.env.BASIC_AUTH || ''

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(a).digest()
  const hb = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

if (BASIC_AUTH) {
  app.use((req, res, next) => {
    const header = req.headers.authorization || ''
    const [scheme, token] = header.split(' ')
    if (scheme === 'Basic' && token) {
      const creds = Buffer.from(token, 'base64').toString('utf8')
      if (safeEqual(creds, BASIC_AUTH)) return next()
    }
    res.setHeader('WWW-Authenticate', 'Basic realm="HyperliquidMonitor"')
    res.status(401).send('Authentication required')
  })
}

// Hashed build assets: cache 1 year. Everything else (index.html): revalidate.
app.use(express.static(path.join(__dirname, 'dist'), {
  setHeaders(res, filePath) {
    const rel = path.relative(path.join(__dirname, 'dist'), filePath).split(path.sep)
    if (rel[0] === 'assets') {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
    } else {
      res.setHeader('Cache-Control', 'no-cache')
    }
  },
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
  res.setHeader('Cache-Control', 'no-cache')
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
