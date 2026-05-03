# Quick Deploy — 5 Minutes

Pick one path. All run permanently.

## Path A: Docker (Easiest)

### 1. On Linux Server
```bash
git clone <repo> HyperliquidMonitor
cd HyperliquidMonitor
docker-compose up -d
```

Done. App runs at `http://server:8051`

### 2. Edit Config
```bash
nano src/config.json
# Reload browser — changes live
```

### 3. Control
```bash
docker-compose logs -f                # View logs
docker-compose restart                # Restart
docker-compose stop                   # Stop
```

---

## Path B: Nginx + Static Build (Fastest)

### 1. On Local Machine
```bash
npm run build
scp -r dist/* user@server:/var/www/HyperliquidMonitor/
scp src/config.json user@server:/var/www/HyperliquidMonitor/
```

### 2. On Server
```bash
sudo apt-get install -y nginx
sudo systemctl start nginx

# Create nginx config
sudo tee /etc/nginx/sites-available/HyperliquidMonitor > /dev/null <<'EOF'
server {
    listen 8051;
    root /var/www/HyperliquidMonitor;
    index index.html;
    location / { try_files $uri /index.html; }
    location = /config.json { add_header Content-Type application/json; }
}
EOF

sudo ln -s /etc/nginx/sites-available/HyperliquidMonitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

App at `http://server:8051`

### 3. Edit Config
```bash
nano /var/www/HyperliquidMonitor/config.json
```

---

## Path C: PM2 (Node Server)

### 1. On Server
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pm2

cd /opt/HyperliquidMonitor
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

### 2. Proxy with Nginx
```bash
sudo tee /etc/nginx/sites-available/HyperliquidMonitor > /dev/null <<'EOF'
server {
    listen 8051;
    location / {
        proxy_pass http://localhost:8051;
        proxy_set_header Host $host;
    }
}
EOF

sudo systemctl restart nginx
```

### 3. Control
```bash
pm2 list
pm2 logs
pm2 restart ecosystem
```

---

## Add HTTPS

All paths, run on server:
```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com
```

Update nginx config to use cert, reload.

---

## Config Changes

Edit config.json on server → reload browser. No rebuild.

```bash
# Docker
nano src/config.json

# Nginx
nano /var/www/HyperliquidMonitor/config.json

# PM2
nano /opt/HyperliquidMonitor/src/config.json
```

---

## Monitoring

### Docker
```bash
docker-compose logs -f
docker ps
```

### Nginx
```bash
tail -f /var/log/nginx/error.log
```

### PM2
```bash
pm2 monit
pm2 logs
```

---

## Summary

| Path | Setup Time | CPU | Memory | Editing Config | Restart |
|------|-----------|-----|--------|---|---------|
| **Docker** | 2min | Low | Low | `docker cp` | `docker restart` |
| **Nginx** | 3min | Very Low | Very Low | Direct | None (static) |
| **PM2** | 4min | Low | Low | Direct | `pm2 restart` |

**Recommended**: Docker if server has it. Else Nginx. PM2 if need dynamic config + node features.

---

## Troubleshooting

**Port 8051 already in use?**
```bash
sudo lsof -i :8051
# Kill: sudo kill -9 <PID>
```

**Permission denied editing config?**
```bash
sudo chmod 666 config.json
```

**App won't load?**
- Check logs: `docker logs`, `tail -f /var/log/nginx/error.log`, `pm2 logs`
- Verify dist/ exists
- Check firewall: `sudo ufw allow 8051/tcp`

**Password not working?**
- Ensure config.json is valid JSON (use `jq config.json`)
- Restart app after config change

---

## Next: Automate Builds

Add CI/CD (GitHub Actions, GitLab CI) to auto-build + deploy on git push.

See: DEPLOY.md for full setup.
