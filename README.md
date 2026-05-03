# HyperliquidMonitor

real-time trading dashboard for hyperliquid perpetuals. 4-8 independent charts, live prices, keyboard shortcuts, dark mode.

**supported deployment targets:**
- windows 11 (dev only)
- raspberry pi 3b+ (docker)
- linux debian 12 + nginx (static)
- linux debian 12 + docker

---

## quick start

### development (windows 11 / macos / linux)

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
npm install
npm run dev
```

open http://localhost:5173 in browser.

**keyboard:**
- `1-8` → focus chart
- `←→` → change timeframe (when chart focused)
- `?` → help modal
- `esc` → unfocus all

### production deployment

see [DEPLOY.md](DEPLOY.md) for:
- raspberry pi 3b+ (docker)
- debian 12 + nginx (recommended)
- debian 12 + docker

or [DEPLOY_QUICK.md](DEPLOY_QUICK.md) for copy-paste commands.

---

## features

- **4-8 charts** — configurable in config.json
- **live prices** — websocket from hyperliquid api
- **macro symbols** — xyz:sp500, cash:wti, xyz:gold, etc.
- **keyboard control** — focus charts, change timeframes, shortcuts
- **password optional** — set in config.json
- **stats bar** — 24h change, volume, funding rate
- **help modal** — press `?` to see all shortcuts
- **responsive** — desktop & tablet

---

## configuration

edit `src/config.json` to customize:

```json
{
  "password": null,
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:SP500", "label": "SP500" },
    { "id": "cash:WTI", "label": "WTI" }
  ],
  "chartCount": 4,
  "timeframes": ["1m", "5m", "15m", "1h", "4h", "1D"],
  "defaultTimeframe": "15m",
  "version": "1.0.0"
}
```

**on production server:** edit config.json, reload browser. no rebuild needed.

---

## build

```bash
npm run build
```

outputs `dist/` folder with static files. deploy to nginx or docker.

---

## architecture

- **frontend:** react + vite (spa)
- **charts:** lightweight-charts (tradingview oss)
- **api:** websocket direct to hyperliquid (public)
- **deployment:** static assets + nginx or docker

no node runtime needed in production (static only).

---

## docs

- [DEPLOY.md](DEPLOY.md) — full deployment guide (windows, pi, debian, docker)
- [DEPLOY_QUICK.md](DEPLOY_QUICK.md) — quick reference
- [CLAUDE.md](CLAUDE.md) — project context & architecture
- [PRD.md](PRD.md) — product requirements & roadmap

---

## troubleshooting

**charts blank?**
- check browser console (F12) for errors
- verify websocket connected (look for green dot in header)
- check hyperliquid api reachable

**config.json not loading?**
- `curl http://localhost:8051/config.json` — should return json
- check file exists and is valid json

**password not working?**
- verify config.json syntax (use `jq`)
- restart app after config change

for more, see [DEPLOY.md](DEPLOY.md) troubleshooting section.

---

## tech stack

- react 19 + vite
- tailwindcss v4 (dark theme)
- lightweight-charts (candlestick charts)
- websocket (live prices)
- docker (optional)

---

## license

private. hyperliquid api is public (no auth required).
