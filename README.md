# HyperliquidMonitor

A real-time trading dashboard for monitoring Hyperliquid perpetuals — featuring 4 independently configurable candlestick charts, a live stats bar, and a sortable market overview table.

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

## Features

### Phase 1 — Charts (MVP)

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

### Phase 2 — Market Overview

| Feature | Description |
|---|---|
| **Stats bar** | Live price, 24h Δ%, volume, funding rate and OI for each of the 4 displayed symbols — updates automatically when you change a chart's symbol |
| **Market table** | All Hyperliquid perps in one scrollable, sortable table |
| **Sort by any column** | Symbol, Price, 24h Δ%, Volume, Funding, OI (USD) — click header to sort, click again to reverse |
| **Funding badges** | Color-coded funding rate: gray (normal) → amber (≥ 0.05%) → red/green (≥ 0.10% extreme) |

---

## Layout

```
┌─────────────────────────────────────────────────────────────┐
│  ◈ HyperliquidMonitor                          ● connected  │  ← Header
├─────────────────────────────────────────────────────────────┤
│  [BTC card] [WTI Oil card] [SPX card] [XYZ100 card]         │  ← Stats bar
├──────────────────────────────────────┬──────────────────────┤
│                                      │  Market Overview      │
│   Chart 1 (BTC)  │  Chart 2 (WTI)   │  Symbol │ Price │ … │
│                  │                  │  ────────────────────  │
│──────────────────┼──────────────────│  BTC    │ 84,234│ … │
│                  │                  │  ETH    │  3,210│ … │
│   Chart 3 (SPX)  │  Chart 4 (XYZ)  │  …                    │
│                  │                  │                        │
└──────────────────┴──────────────────┴────────────────────────┘
```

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
│   ├── hyperliquid.js              # REST client
│   └── websocket.js                # Singleton WebSocket manager
├── components/
│   ├── chart/
│   │   └── CandleChart.jsx         # lightweight-charts imperative wrapper
│   ├── chartGrid/
│   │   ├── ChartGrid.jsx           # 2×2 grid
│   │   └── ChartPanel.jsx          # Chart panel with controls + live header
│   ├── controls/
│   │   ├── SymbolSelector.jsx      # Searchable symbol dropdown
│   │   └── TimeframeSelector.jsx   # TF button group
│   ├── marketTable/
│   │   ├── MarketTable.jsx         # Sortable market overview table
│   │   ├── MarketTableRow.jsx      # Single row
│   │   └── FundingBadge.jsx        # Color-coded funding rate badge
│   └── statsBar/
│       └── StatsBar.jsx            # 4 stat cards for displayed symbols
├── constants/
│   ├── defaultSymbols.js
│   └── intervals.js
├── context/
│   ├── MarketContext.jsx           # Market data + coin list (30s poll)
│   └── PriceContext.jsx            # Live mid-prices via WebSocket
├── hooks/
│   └── useCandleData.js            # REST + WS candle data per panel
└── utils/
    ├── candleAdapter.js            # Hyperliquid OHLC → lightweight-charts
    └── formatters.js               # Price, %, volume, funding formatters
```

---

## Roadmap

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
