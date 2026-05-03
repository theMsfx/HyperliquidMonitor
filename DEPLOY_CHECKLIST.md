# Deployment Checklist

## Before Deploy

- [ ] Build succeeds: `npm run build`
- [ ] No errors in dist/
- [ ] config.json has correct symbols
- [ ] config.json password set (or null if none)
- [ ] Git committed (for rollback)

## Choose Deployment Path

### Docker (Recommended if server has Docker)
- [ ] Dockerfile in project root
- [ ] docker-compose.yml in project root
- [ ] nginx.conf in project root
- [ ] Server has Docker + Docker Compose installed

**Deploy:**
```bash
git clone <repo>
cd HyperliquidMonitor
docker-compose up -d
```

### Nginx + Static (Recommended if no Docker)
- [ ] `npm run build` done locally
- [ ] dist/ folder ready to upload
- [ ] config.json ready to upload
- [ ] Server has nginx installed
- [ ] nginx.conf template saved (from DEPLOY.md)

**Deploy:**
```bash
scp -r dist/* user@server:/var/www/HyperliquidMonitor/
scp src/config.json user@server:/var/www/HyperliquidMonitor/
# On server: update nginx config and restart
```

### PM2 (If need Node features)
- [ ] `npm run build` done locally
- [ ] dist/ uploaded to server
- [ ] Node 18+ installed on server
- [ ] PM2 installed globally: `npm install -g pm2`
- [ ] ecosystem.config.js in project
- [ ] server.js in project
- [ ] server.js has express dependency

**Deploy:**
```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## After Deploy

- [ ] App loads: `curl http://server/`
- [ ] config.json serves: `curl http://server/config.json`
- [ ] Password auth works (if configured)
- [ ] Symbol selector shows HIP-3 symbols
- [ ] Reset Layout button present in header
- [ ] Charts load with live data
- [ ] Logs show no errors
  - Docker: `docker-compose logs -f`
  - Nginx: `tail -f /var/log/nginx/error.log`
  - PM2: `pm2 logs`

## Add HTTPS (Optional but Recommended)

- [ ] Domain points to server
- [ ] Port 8051 accessible from internet
- [ ] Certbot installed: `sudo apt-get install certbot python3-certbot-nginx`
- [ ] Cert requested: `sudo certbot certonly --nginx -d yourdomain.com`
- [ ] nginx.conf updated with SSL paths
- [ ] HTTP redirects to HTTPS
- [ ] Certificate auto-renewal configured

## Monitoring

- [ ] Logs accessible and checked daily
- [ ] Uptime monitoring in place (optional)
- [ ] Alerts for crashes (PM2 native, or external tool)
- [ ] Config.json writable by app user

## Config Management

- [ ] config.json location known and documented
- [ ] Password backed up securely (if set)
- [ ] Symbol list matches trading strategy
- [ ] Chart count matches screen layout
- [ ] Default timeframe set

## Rollback Plan

- [ ] Previous dist/ tarball saved
- [ ] Quick rollback command documented
- [ ] git history clean for reverting

**Rollback (Nginx):**
```bash
scp -r backup/dist/* user@server:/var/www/HyperliquidMonitor/
# Reload browser
```

**Rollback (Docker):**
```bash
docker-compose down
docker-compose up -d  # uses previous image
```

**Rollback (PM2):**
```bash
pm2 revert
pm2 restart
```

## Security Checklist

- [ ] Firewall allows only 8051/443
- [ ] SSH key auth (not password)
- [ ] config.json not committed to git if password set
- [ ] File permissions correct: `chmod 755 dist`, `chmod 644 config.json`
- [ ] No sensitive data in logs
- [ ] HTTPS enabled for production

## Troubleshooting

**App won't start**
- [ ] Check logs for JS errors
- [ ] Verify config.json valid JSON: `jq config.json`
- [ ] Check dist/ has index.html
- [ ] Verify web server process running

**config.json not loading**
- [ ] Check HTTP 200 response: `curl -i http://server/config.json`
- [ ] Verify Content-Type: application/json
- [ ] Check file permissions

**Password not working**
- [ ] Browser console for errors
- [ ] config.json syntax correct
- [ ] Restart app after config change

**Charts not loading data**
- [ ] Check browser Network tab for API calls
- [ ] Verify Hyperliquid API reachable
- [ ] Check WS connection in DevTools

## Performance Tuning (Optional)

- [ ] Cache headers set for assets (1y)
- [ ] Compression enabled (nginx default)
- [ ] CDN for assets (if needed)
- [ ] Resource limits set (Docker)

## Documentation

- [ ] Server IP/domain documented
- [ ] Deploy commands saved
- [ ] config.json location documented
- [ ] Emergency contacts listed
- [ ] Runbook created for common tasks

## Go Live

- [ ] All checks passed
- [ ] Team notified
- [ ] Monitoring active
- [ ] Support on standby
- [ ] 🎉 Deploy successful

---

## Quick Reference

```bash
# Docker
docker-compose up -d                  # Start
docker-compose logs -f                # Monitor
docker-compose restart                # Restart
docker-compose down                   # Stop

# Nginx + Static
sudo systemctl restart nginx
tail -f /var/log/nginx/error.log

# PM2
pm2 start ecosystem.config.js
pm2 logs
pm2 restart ecosystem
```

## Support

Stuck? Check:
1. DEPLOY_QUICK.md (fastest start)
2. DEPLOY.md (detailed options)
3. Logs (most info about errors)
4. Browser DevTools (client-side issues)
