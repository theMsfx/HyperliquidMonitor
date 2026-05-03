# Deploy to Linux Web Server

Run app permanently on Linux. Three options: nginx + static build, PM2, Docker.

## Option 1: Nginx (Recommended for Static)

Fast, lightweight. Best if config rarely changes.

### 1. Build on Local Machine

```bash
npm run build
```

Outputs `dist/` folder with static files.

### 2. Copy to Server

```bash
scp -r dist/ user@server.com:/var/www/HyperliquidMonitor/
scp src/config.json user@server.com:/var/www/HyperliquidMonitor/config.json
```

### 3. Configure Nginx

SSH into server, create `/etc/nginx/sites-available/HyperliquidMonitor`:

```nginx
server {
    listen 8051;
    server_name yourdomain.com;

    root /var/www/HyperliquidMonitor;
    index index.html;

    # SPA routing — all routes → index.html
    location / {
        try_files $uri /index.html;
    }

    # config.json endpoint
    location = /config.json {
        add_header Content-Type application/json;
        try_files /config.json =404;
    }

    # Cache-busting for assets
    location ~* \.(js|css|png|jpg|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/HyperliquidMonitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 4. Update config.json on Server

SSH in and edit:
```bash
nano /var/www/HyperliquidMonitor/config.json
```

Reload browser — no rebuild needed.

## Option 2: PM2 (Node Server + Auto-Restart)

Runs a Node server. Auto-restarts on crash/reboot.

### 1. Build Locally

```bash
npm run build
```

### 2. Create Express Server

On server, create `server.js`:

```javascript
import express from 'express'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()

app.use(express.static(path.join(__dirname, 'dist')))

// config.json endpoint
app.get('/config.json', (req, res) => {
  const cfgPath = path.join(__dirname, 'config.json')
  res.setHeader('Content-Type', 'application/json')
  res.sendFile(cfgPath, err => {
    if (err) res.status(404).json({ error: 'config not found' })
  })
})

// SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

app.listen(8051, () => console.log('Server running on :8051'))
```

### 3. Install PM2

```bash
sudo npm install -g pm2
```

### 4. Start App with PM2

```bash
pm2 start server.js --name HyperliquidMonitor
pm2 save
pm2 startup
```

Auto-starts on reboot.

### 5. Proxy via Nginx

```nginx
server {
    listen 8051;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:8051;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Monitor/Control

```bash
pm2 list                 # Show status
pm2 logs HyperliquidMonitor     # View logs
pm2 restart HyperliquidMonitor  # Restart
pm2 stop HyperliquidMonitor     # Stop
```

## Option 3: Docker (Portable, Easy Deploy)

Best if server has Docker. Includes Nginx + app bundled.

### 1. Create Dockerfile

In project root:

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/src/config.json /usr/share/nginx/html/config.json
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8051
CMD ["nginx", "-g", "daemon off;"]
```

### 2. Create nginx.conf

```nginx
server {
    listen 8051;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location = /config.json {
        add_header Content-Type application/json;
        try_files /config.json =404;
    }

    location ~* \.(js|css|png|jpg|svg)$ {
        expires 1y;
    }
}
```

### 3. Build Image

```bash
docker build -t HyperliquidMonitor .
```

### 4. Run Container

```bash
docker run -d \
  --name HyperliquidMonitor \
  -p 8051:8051 \
  -v /path/to/config.json:/usr/share/nginx/html/config.json \
  HyperliquidMonitor
```

Auto-restarts on crash/reboot (add `--restart always`).

## HTTPS / SSL

### With Certbot (Let's Encrypt)

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

Update Nginx config:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # ... rest of config
}

server {
    listen 8051;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

Auto-renew:
```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

## Config Updates

All options: SSH and edit `/path/to/config.json`, reload browser.

```bash
ssh user@server.com
nano /var/www/HyperliquidMonitor/config.json
# or
nano /path/to/docker/config.json
```

Changes apply immediately (browser only caches 1 hour).

## Firewall

Open ports (Ubuntu):
```bash
sudo ufw allow 8051/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Monitoring

### PM2 Monitoring
```bash
pm2 monit
```

### Nginx Logs
```bash
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Docker Logs
```bash
docker logs -f HyperliquidMonitor
```

## Quick Checklist

- [ ] Build: `npm run build`
- [ ] Copy dist/ to server
- [ ] Configure web server (nginx/PM2/Docker)
- [ ] Test: `curl http://localhost/` → shows app
- [ ] Add HTTPS (certbot)
- [ ] Edit config.json for password/symbols
- [ ] Test password auth in browser
- [ ] Setup monitoring/alerts

## Troubleshooting

**App won't load** → Check nginx/PM2 logs, verify dist/ exists
**Config.json 404** → Ensure file copied to server, nginx config correct
**Password not working** → Verify config.json syntax (valid JSON)
**Can't edit config** → Check file permissions: `chmod 644 config.json`

## Recommended: Option 1 (Nginx)

- Simplest setup
- Fastest (static files)
- Lowest resource usage
- No extra services to maintain
