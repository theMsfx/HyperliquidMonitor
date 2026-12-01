# quick reference

## windows 11

```bash
npm install && npm run dev
# http://localhost:5173
```

## raspberry pi 3 (docker)

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
docker-compose up -d
# http://raspberry-ip:8051
```

## debian 12 + nginx (recommended)

**locally:**
```bash
npm run build
scp -r dist/* user@server:/var/www/HyperliquidMonitor/
scp src/config.json user@server:/var/www/HyperliquidMonitor/
```

**on server:**
```bash
sudo apt-get install -y nginx
sudo mkdir -p /var/www/HyperliquidMonitor

# copy nginx config from DEPLOY.md, then:
sudo ln -s /etc/nginx/sites-available/HyperliquidMonitor /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
sudo systemctl restart nginx
```

**http://your-server:8051**

## debian 12 + docker

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
sudo docker-compose up -d
# http://your-server:8051
```

## node server (optional)

```bash
npm install && npm start                 # http://localhost:8051
BASIC_AUTH=user:pass npm start           # real auth (config.json password is only a UI lock)
```

## ssl (docker)

bind container to localhost, put host nginx + certbot in front. see DEPLOY.md "ssl on docker deployment" for full config.

```bash
# docker-compose.yml: ports: "127.0.0.1:8051:8051"
sudo apt-get install -y nginx certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## common commands

```bash
# view logs
docker-compose logs -f
tail -f /var/log/nginx/error.log

# restart
docker-compose restart
sudo systemctl restart nginx

# edit config
nano src/config.json
docker-compose restart
```

**tips**
- edits to `config.json` need no rebuild, just reload the browser
- `index.html` must stay no-cache (see nginx config in DEPLOY.md), or clients keep the old version
- password in `config.json` is a UI lock only. use nginx `auth_basic` or `BASIC_AUTH` for real protection

**full guide:** see DEPLOY.md
