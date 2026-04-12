# HyperliquidMonitor

A real-time trading dashboard for monitoring Hyperliquid perpetuals — featuring 4 independently configurable candlestick charts with live price updates and a searchable symbol selector.

---

## Prerequisites

- **Node.js 18+** — [Download](https://nodejs.org/)
- **npm 9+** (bundled with Node.js)
- Internet access (connects to Hyperliquid API — no API key required)

---

## Installation

```bash
# 1. Enter the project directory
cd "HyperliquidMonitor"

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Build for Production

```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build locally
```

---

## Features — Phase 1 (MVP)

| Feature | Description |
|---|---|
| **4-chart grid** | 2×2 layout, each panel fully independent |
| **Symbol selector** | Searchable dropdown — shows all Hyperliquid perps |
| **Timeframe selector** | 1m / 5m / 15m / 1h / 4h / 1D per chart |
| **Live prices** | allMids WebSocket stream, updates ~1s |
| **24h Δ%** | Computed from REST market data, shown in each chart header |
| **Candlestick charts** | TradingView lightweight-charts — professional OHLC rendering |
| **WS status indicator** | Green / yellow / red dot in header shows connection health |
| **Auto-reconnect** | WebSocket reconnects automatically with exponential backoff |
| **Dark theme** | Trader-optimized dark UI |

---

## Default Symbols

| Chart | Symbol ID | Display |
|---|---|---|
| 1 | `BTC` | BTC |
| 2 | `cash:WTI` | WTI Oil |
| 3 | `xyz:SPX` | SPX (S&P 500) |
| 4 | `xyz:XYZ100` | XYZ100 (Nasdaq-100) |

If a default symbol is not available on Hyperliquid, it automatically falls back to `ETH`.

---

## Project Structure

```
src/
├── api/
│   ├── hyperliquid.js       # REST client (fetchMeta, fetchCandles, fetchMarketData)
│   └── websocket.js         # Singleton WebSocket manager
├── components/
│   ├── chart/
│   │   └── CandleChart.jsx  # lightweight-charts imperative wrapper
│   ├── chartGrid/
│   │   ├── ChartGrid.jsx    # 2×2 grid container
│   │   └── ChartPanel.jsx   # Single chart panel with controls
│   └── controls/
│       ├── SymbolSelector.jsx
│       └── TimeframeSelector.jsx
├── constants/
│   ├── defaultSymbols.js
│   └── intervals.js
├── context/
│   ├── MarketContext.jsx    # Market data + coin list (30s poll)
│   └── PriceContext.jsx     # Live mid-prices via WebSocket
├── hooks/
│   └── useCandleData.js     # REST + WS candle data per panel
└── utils/
    ├── candleAdapter.js     # Hyperliquid OHLC → lightweight-charts format
    └── formatters.js        # Price, %, volume, funding formatters
```

---

## Roadmap

- **Phase 2** — Sortable market overview table, stats bar, funding rate badges
- **Phase 3** — localStorage persistence, volume sub-charts, loading skeletons, keyboard shortcuts
- **Phase 4** — Top movers widget, price alerts, OI overlay, correlation matrix, layout modes

See `PRD.md` for the full product requirements document.

---

## API

Hyperliquid API is public — no authentication required.

- REST: `https://api.hyperliquid.xyz/info`
- WebSocket: `wss://api.hyperliquid.xyz/ws`

---

## Tech Stack

- [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- [lightweight-charts v4](https://tradingview.github.io/lightweight-charts/) by TradingView
- Vanilla CSS (no external CSS framework — keeps bundle minimal)
