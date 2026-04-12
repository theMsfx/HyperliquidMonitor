# HyperliquidMonitor

A real-time trading dashboard for monitoring Hyperliquid perpetuals — 4 independently configurable candlestick charts with live price updates, a stats bar, and a sortable market overview table.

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
| **Stats bar** | Live price, 24h Δ%, volume, funding rate and OI for each of the 4 displayed symbols |
| **Market table** | All Hyperliquid perps in a scrollable, sortable table |
| **Sort by any column** | Symbol, Price, 24h Δ%, Volume, Funding, OI — click header to sort/reverse |
| **Funding badges** | Color-coded: gray (normal) → amber (≥ 0.05%) → red/green (≥ 0.10%) |

### Phase 3 — Persistence & Polish

| Feature | Description |
|---|---|
| **Volume sub-chart** | Volume histogram below each candlestick chart — green/red bars matching candle direction |
| **Loading skeletons** | Animated placeholder bars shown while candle data is fetching |
| **Error states** | Clear "No data available" overlay if a symbol has no history |
| **localStorage persistence** | Your 4 symbol + timeframe settings are saved across browser refreshes |
| **Keyboard shortcuts** | See table below |
| **Panel focus indicator** | Green border + highlighted badge on the active panel |

#### Keyboard Shortcuts

| Key | Action |
|---|---|
| `1` `2` `3` `4` | Focus / unfocus chart panel (toggle) |
| `←` `→` | Change timeframe on the focused panel |
| `Esc` | Unfocus all panels |

---

## Layout

```
┌─────────────────────────────────────────────────────────────────────────┐
│  ◈ HyperliquidMonitor     1–4 focus · ←→ timeframe · Esc    ● connected │
├─────────────────────────────────────────────────────────────────────────┤
│  [BTC card]  [WTI Oil card]  [SPX card]  [XYZ100 card]                  │
├──────────────────────────────────────────────┬──────────────────────────┤
│                                              │  Market Overview          │
│  [1] BTC / 15m       │  [2] WTI / 15m       │  Symbol │ Price │ …      │
│  ┌──────────────────┐ │ ┌──────────────────┐ │  ─────────────────────── │
│  │ candlestick chart│ │ │ candlestick chart│ │  BTC    │ 84,234 │ …    │
│  │ volume bars      │ │ │ volume bars      │ │  ETH    │  3,210 │ …    │
│  └──────────────────┘ │ └──────────────────┘ │  …                       │
│  ─────────────────────┤────────────────────  │                           │
│  [3] SPX / 15m       │  [4] XYZ100 / 15m    │                           │
│  ┌──────────────────┐ │ ┌──────────────────┐ │                           │
│  │                  │ │ │                  │ │                           │
│  └──────────────────┘ │ └──────────────────┘ │                           │
└──────────────────────────────────────────────┴──────────────────────────┘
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
Your custom symbol selections are saved to `localStorage` and restored on next visit.

---

## Project Structure

```
src/
├── api/
│   ├── hyperliquid.js              # REST client
│   └── websocket.js                # Singleton WebSocket manager
├── components/
│   ├── chart/
│   │   ├── CandleChart.jsx         # lightweight-charts with volume histogram
│   │   └── ChartSkeleton.jsx       # Animated loading skeleton
│   ├── chartGrid/
│   │   ├── ChartGrid.jsx           # 2×2 grid with focus management
│   │   └── ChartPanel.jsx          # Panel: controls, header, chart, overlays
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
│   ├── useCandleData.js            # REST + WS candle data per panel
│   ├── useKeyboardShortcuts.js     # 1-4 / ←→ / Esc shortcuts
│   └── useLocalStorage.js          # localStorage-backed useState
└── utils/
    ├── candleAdapter.js            # Hyperliquid OHLC+volume → lightweight-charts
    └── formatters.js               # Price, %, volume, funding formatters
```

---

## Roadmap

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
