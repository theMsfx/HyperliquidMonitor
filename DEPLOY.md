# deployment guide

hyperliquidmonitor runs on 4 target platforms. pick your setup below.

---

## windows 11 — local development & testing

### setup

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
npm install
npm run dev
```

open `http://localhost:5173` in browser.

### build for production

```bash
npm run build
```

outputs `dist/` folder. deploy to linux server or use docker.

### notes

- wsl2 (windows subsystem for linux) recommended for better performance
- can't run as persistent service on windows 11 without wsl2/docker
- dev server hot-reloads on file changes

---

## raspberry pi 3 — docker (recommended)

raspberry pi 3 specs: 1gb ram, 4 cores. tight but works with docker.

### prerequisites

```bash
sudo apt-get update && sudo apt-get upgrade -y
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
newgrp docker
```

### deploy

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
docker-compose up -d
```

app runs at `http://raspberry-ip:8051`

### manage

```bash
docker-compose logs -f              # view logs
docker-compose restart              # restart app
docker-compose stop                 # stop
docker-compose down                 # remove
```

### edit config

```bash
nano src/config.json
docker-compose restart
```

### notes

- build is slow on pi (5-10min). do it once, reuse image
- resource limits in docker-compose.yml prevent oom crashes
- if low on disk space: `docker system prune -a`

---

## linux debian 12 + nginx — static build (fast & light)

best for production. no node runtime needed, pure static assets + nginx.

### 1. build locally (windows 11 or macos)

```bash
npm run build
```

### 2. prepare server

```bash
ssh user@your-server
sudo apt-get update
sudo apt-get install -y nginx
sudo mkdir -p /var/www/HyperliquidMonitor
```

### 3. copy files

from local machine:

```bash
scp -r dist/* user@your-server:/var/www/HyperliquidMonitor/
scp src/config.json user@your-server:/var/www/HyperliquidMonitor/
```

### 4. nginx config

on server, edit `/etc/nginx/sites-available/HyperliquidMonitor`:

```nginx
server {
    listen 8051;
    server_name your-domain.com;

    root /var/www/HyperliquidMonitor;
    index index.html;

    # spa routing
    location / {
        try_files $uri /index.html;
    }

    # config.json always fresh
    location = /config.json {
        add_header Content-Type application/json;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }

    # cache assets 1 year
    location ~* \.(js|css|png|jpg|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 5. enable & start

```bash
sudo ln -s /etc/nginx/sites-available/HyperliquidMonitor /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl restart nginx
sudo systemctl enable nginx
```

app runs at `http://your-server:8051`

### 6. edit config

```bash
nano /var/www/HyperliquidMonitor/config.json
```

reload browser. no rebuild needed.

### monitoring

```bash
tail -f /var/log/nginx/error.log
tail -f /var/log/nginx/access.log
```

### update app

```bash
# locally
npm run build

# copy new build
scp -r dist/* user@your-server:/var/www/HyperliquidMonitor/

# no nginx restart needed for static files
```

---

## linux debian 12 + docker — easy deployment

docker handles builds, dependencies, and updates. pick this if you prefer simplicity.

### prerequisites

```bash
ssh user@your-server
sudo apt-get update
sudo apt-get install -y docker.io docker-compose
sudo usermod -aG docker $USER
exit
ssh user@your-server  # reconnect
```

### deploy

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
docker-compose up -d
```

app runs at `http://your-server:8051`

### manage

```bash
docker-compose logs -f              # view real-time logs
docker-compose ps                   # status
docker-compose restart              # restart app
docker-compose stop                 # stop
docker-compose down                 # remove container, keep image
```

### edit config

```bash
nano src/config.json
docker-compose restart
```

### update app

```bash
git pull origin main
docker-compose up -d --build
```

rebuilds image and restarts.

### monitoring

```bash
docker stats                        # resource usage
docker-compose logs -f              # follow logs
```

---

## firewall & https

### open port 8051

```bash
sudo ufw allow 8051/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### https with let's encrypt (optional)

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
```

update nginx config to use cert:

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;
    
    # ... rest of config above ...
}

# redirect http to https
server {
    listen 8051;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}
```

auto-renew certs:

```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

---

## troubleshooting

**port 8051 in use?**
```bash
sudo lsof -i :8051
sudo kill -9 <PID>
```

**nginx config error?**
```bash
sudo nginx -t
sudo systemctl status nginx
tail -f /var/log/nginx/error.log
```

**docker won't start?**
```bash
docker-compose logs -f
docker system prune -a  # clean up old images
docker-compose up -d --build  # rebuild
```

**config.json not loading?**
```bash
curl -i http://localhost:8051/config.json
# check 200 response and Content-Type: application/json
```

**app loads but charts blank?**
- check browser console (F12) for errors
- verify hyperliquid api reachable: ping api.hyperliquid.xyz
- check websocket: look for `wss://api.hyperliquid.xyz/ws` in network tab

---

## comparing platforms

| platform | setup time | maintenance | cost | notes |
|----------|-----------|-------------|------|-------|
| **windows 11** | 5min | none | free | dev only, not persistent |
| **raspberry pi 3** | 15min | low | $40 | docker only, slow build |
| **debian 12 + nginx** | 10min | very low | $5-10/mo | recommended for production |
| **debian 12 + docker** | 10min | low | $5-10/mo | easier updates, slightly more overhead |

**recommended production setup:**
- debian 12 + nginx (fastest, minimal dependencies)
- or debian 12 + docker (if you deploy multiple apps)

---

## next: ci/cd

automate deploys with github actions:
- on git push, build & test
- deploy to server automatically
- see github actions docs for example workflows
