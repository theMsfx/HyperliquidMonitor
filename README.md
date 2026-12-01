# HyperliquidMonitor

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Version](https://img.shields.io/badge/version-1.2.1-blue)
![React](https://img.shields.io/badge/React-18-61dafb)

A fast, self-hosted, real-time trading dashboard for [Hyperliquid](https://hyperliquid.xyz) perpetuals. Watch 4–8 independent candlestick charts at once, with live prices over a single shared WebSocket, in an AMOLED-black theme. It runs on anything from a desktop to a Raspberry Pi 3B+.

![HyperliquidMonitor: 8 charts with market overview sidebar](docs/screenshot.png)

No backend and no API keys. The browser talks straight to Hyperliquid's public API, and the production build is just static files.

## Features

- **4–8 independent charts**: each has its own symbol and timeframe, plus a global timeframe switch
- **Live prices**: one shared WebSocket, ref-counted subscriptions, zero re-render chart updates
- **Macro & commodity symbols (HIP-3)**: `xyz:SP500`, `cash:WTI`, `xyz:GOLD`, `xyz:SILVER` and more
- **Indicators**: EMA/SMA overlays, configurable period and color
- **Market overview**: stats bar (24h change, volume, funding), top movers, funding chart, correlation matrix
- **Price alerts**: browser notifications when a level is crossed
- **Keyboard control**: `1`–`8` focus a chart, `←` `→` change timeframe, `?` help
- **Responsive**: desktop, tablet and a dedicated mobile layout
- **Runtime config**: change symbols, chart count and indicators by editing `config.json`, with no rebuild

## Requirements

- Node.js 18+ and npm (build only; production needs no Node)
- A modern browser

## Quick start (development)

```bash
git clone https://github.com/theMsfx/HyperliquidMonitor.git
cd HyperliquidMonitor
npm install
npm run dev
```

Open <http://localhost:5173>.

## Build

```bash
npm run build      # outputs static files to dist/
npm run preview    # optional: serve the production build locally
```

`dist/` contains everything needed. Serve it with any static web server (nginx, Caddy, Docker, etc.).

Optional: `npm start` builds and serves `dist/` with the bundled Express server (`server.js`, port `8051`).

## Deployment

| Target | How |
|--------|-----|
| Debian 12 + nginx (recommended) | copy `dist/` and `src/config.json` to the web root, use the nginx config from [DEPLOY.md](DEPLOY.md) |
| Docker (also Raspberry Pi 3B+) | `docker-compose up -d`, then open `http://<host>:8051` |
| Node (`server.js`) | `npm start`, optionally with `BASIC_AUTH=user:pass` |

Full guides: [DEPLOY.md](DEPLOY.md) (SSL, reverse proxy, troubleshooting) and [DEPLOY_QUICK.md](DEPLOY_QUICK.md) (copy-paste commands).

## Configuration

Edit `src/config.json` (served at `/config.json`). On a deployed server, edit the copy in the web root and reload the browser. No rebuild is needed.

```json
{
  "password": null,
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:SP500", "label": "SP500" },
    { "id": "cash:WTI", "label": "WTI" }
  ],
  "chartCount": 6,
  "timeframes": ["1m", "5m", "15m", "1h", "4h", "1D"],
  "defaultTimeframe": "15m",
  "chartRightOffset": 5,
  "indicators": [
    { "enabled": true, "name": "EMA 20", "type": "EMA", "period": 20, "color": "rgba(38,220,180,0.65)" },
    { "enabled": true, "name": "SMA 50", "type": "SMA", "period": 50, "color": "rgba(80,140,255,0.65)" }
  ],
  "mobileLayout": { "columns": 1, "hideStats": true, "hideSidebar": true }
}
```

| Field | Description |
|-------|-------------|
| `password` | `null` or a string. Shows a lock screen on load (see the security note below) |
| `symbols` | Hyperliquid symbol ids. HIP-3 symbols use `dex:TICKER` |
| `chartCount` | Number of visible charts (1–8) |
| `timeframes` / `defaultTimeframe` | Must match Hyperliquid candle intervals |
| `chartRightOffset` | Empty bars after the last candle |
| `indicators` | EMA/SMA overlays |
| `mobileLayout` | Columns and hidden panels on narrow screens |

> **Security note:** `config.json` is public, so `password` is a UI lock only. For real access control use nginx `auth_basic` or run `server.js` with `BASIC_AUTH=user:pass`.

### Adding a symbol

Add `{ "id": "<symbol>", "label": "<label>" }` to `symbols`, and check Hyperliquid has candles for it. HIP-3 symbols return candles but no market stats, so the stats bar shows "—" for them. That's expected.

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `1`–`8` | Focus chart (press again to unfocus) |
| `←` `→` | Previous/next timeframe (chart focused) |
| `Esc` | Unfocus all charts |
| `?` | Toggle help |

## Tech stack

React 18 · Vite 5 · [lightweight-charts](https://github.com/tradingview/lightweight-charts) · Hyperliquid public REST + WebSocket API · nginx / Docker (optional)

## Troubleshooting

- **Charts blank**: check the browser console and the green connection dot in the header, and confirm `api.hyperliquid.xyz` is reachable.
- **"Config failed to load"**: the app needs valid JSON at `/config.json`. Run `curl -i http://localhost:8051/config.json`, which should return `200` and `application/json`.
- **Old version after deploy**: `index.html` must not be cached. See the nginx config in [DEPLOY.md](DEPLOY.md).

## Contributing

Issues and pull requests are welcome. Please keep changes focused and run `npm run build` before submitting. Version history is in [CHANGELOG.md](CHANGELOG.md).

## Support the project ☕

HyperliquidMonitor is free, open source, and built in spare hours. If it sharpens your trading, keeps your screens glowing, or just saves you a few tabs, fuel the next feature:

- ☕ **[Buy me a coffee](https://buymeacoffee.com/themsfx)**
- 💙 **[Support on Ko-fi](https://ko-fi.com/themsfx)**

Every coffee becomes new charts, indicators and late-night bug fixes. Thank you! 🚀

## Disclaimer

Not affiliated with Hyperliquid. This software is provided for informational purposes only and is not financial advice. Trading perpetual futures carries significant risk. Use at your own risk.

## License

[MIT](LICENSE) © 2026 theMsfx
