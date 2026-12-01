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

- requires node.js 18+ and npm (build only)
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

    # optional real auth (config.json password is only a UI lock):
    # auth_basic "HyperliquidMonitor";
    # auth_basic_user_file /etc/nginx/.htpasswd;   # sudo htpasswd -c /etc/nginx/.htpasswd user

    # spa routing — index.html always revalidated
    location / {
        add_header Cache-Control "no-cache";
        try_files $uri /index.html;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    # config.json always fresh
    location = /config.json {
        default_type application/json;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
        try_files /config.json =404;
    }

    # hashed build assets — cache 1 year
    location ~* \.(js|css|png|jpg|svg|woff|woff2)$ {
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
}
```

> **password note:** `config.json` is served publicly, so the `password` field is a UI lock only (anyone can `curl /config.json`). for real protection use nginx `auth_basic` (above), or `BASIC_AUTH=user:pass` when running `server.js`.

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

## ssl on docker deployment

docker's internal nginx (nginx.conf) has no cert support built in. terminate tls with a **host nginx reverse proxy** in front of the container instead.

### 1. bind docker to localhost only

edit `docker-compose.yml` — don't expose 8051 publicly, only to the host:

```yaml
ports:
  - "127.0.0.1:8051:8051"
```

```bash
docker-compose up -d
```

### 2. install nginx + certbot on host

```bash
sudo apt-get update
sudo apt-get install -y nginx certbot python3-certbot-nginx
```

### 3. reverse proxy config

`/etc/nginx/sites-available/HyperliquidMonitor`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:8051;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location = /config.json {
        proxy_pass http://127.0.0.1:8051;
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/HyperliquidMonitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 4. firewall

open before requesting the cert — certbot's http-01 challenge needs port 80 reachable:

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 5. get cert & enable https

```bash
sudo certbot --nginx -d your-domain.com
```

certbot rewrites the config to add `listen 443 ssl`, cert paths, and an http→https redirect. no manual edit needed.

### 6. auto-renew

```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

app now runs at `https://your-domain.com` — docker container stays on `127.0.0.1:8051`, unreachable directly from outside.

### update app

```bash
git pull origin main
docker-compose up -d --build
# no nginx reload needed — proxy config untouched
```

---

## firewall & https (nginx-only deployment, no docker)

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
# 404 → app runs with defaults (no password)
# html or other error → app shows locked "Config failed to load" screen
```

**password prompt not showing / "Config failed to load"?**
- app fetches `/config.json` (not `/src/config.json`). make sure nginx/express serves it at that path
- `curl http://localhost:8051/config.json | jq .` must be valid json, not html

**old version still showing after deploy?**
- `index.html` must be `no-cache` (see nginx block). check: `curl -I http://localhost:8051/ | grep -i cache-control`
- hard reload once (ctrl+shift+r) if browser cached old `index.html`

**app loads but charts blank?**
- check browser console (F12) for errors
- verify hyperliquid api reachable: ping api.hyperliquid.xyz
- check websocket: look for `wss://api.hyperliquid.xyz/ws` in network tab

---

## node server (optional)

serve `dist/` with the bundled express server instead of nginx/docker:

```bash
npm install
npm start                          # builds, then serves on :8051
BASIC_AUTH=user:pass npm start     # optional real access control
```

- `config.json` is read from `src/config.json` on every request, so edits need no rebuild
- `index.html` and `config.json` are never cached, only hashed `/assets/*`
- for a persistent service use pm2 (`ecosystem.config.cjs`) or the systemd unit `HyperliquidMonitor.service`
- `config.json` `password` is a UI lock only. use `BASIC_AUTH` or nginx `auth_basic` for real protection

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
