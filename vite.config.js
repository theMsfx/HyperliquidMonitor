import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'

// Dev: serve src/config.json at /config.json (same path as prod servers).
function serveConfigJson() {
  return {
    name: 'serve-config-json',
    configureServer(server) {
      server.middlewares.use('/config.json', (req, res) => {
        fs.readFile('src/config.json', 'utf8', (err, data) => {
          if (err) {
            res.statusCode = 404
            res.end()
            return
          }
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Cache-Control', 'no-store')
          res.end(data)
        })
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), serveConfigJson()],
})
