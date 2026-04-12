# HyperliquidMonitor

A real-time trading dashboard for monitoring Hyperliquid perpetuals — 4 independently configurable candlestick charts with live data, a sortable market table, top movers, funding rate history, correlation matrix, and price alerts.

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
| **WS status indicator** | Green / yellow / red dot shows connection health |
| **Auto-reconnect** | WebSocket reconnects with exponential backoff |
| **Dark theme** | Trader-optimized dark UI |

### Phase 2 — Market Overview
| Feature | Description |
|---|---|
| **Stats bar** | Live price, 24h Δ%, volume, funding, OI for all 4 displayed symbols |
| **Market table** | All Hyperliquid perps — scrollable, sortable by any column |
| **Funding badges** | Color-coded: gray → amber (≥0.05%) → red/green (≥0.10%) |

### Phase 3 — Persistence & Polish
| Feature | Description |
|---|---|
| **Volume sub-chart** | Volume histogram below each candlestick chart, direction-coloured |
| **Loading skeletons** | Animated placeholder while candle data fetches |
| **Error states** | Clear overlay when a symbol has no data |
| **localStorage** | Symbol + interval + layout saved across browser sessions |
| **Keyboard shortcuts** | See table below |
| **Panel focus** | Green border + highlighted index badge on active panel |

### Phase 4 — Advanced Trader Tools
| Feature | Description |
|---|---|
| **Layout modes** | Switch between 2×2, 1-large+3, 4 rows, 4 columns — saved to localStorage |
| **OI + Funding stats** | Open Interest, funding rate, and 24h volume shown in every chart header |
| **Price alerts** | Set above/below price alerts per symbol — fires browser notifications when crossed; persisted to localStorage |
| **Top Movers tab** | Live top-5 gainers and top-5 losers by 24h % — updates in real time |
| **Funding History tab** | 30-day historical funding rate chart (lightweight-charts line chart) for any of the 4 displayed symbols |
| **Correlation Matrix tab** | 4×4 heatmap of 60-day daily log-return correlations between the 4 displayed symbols |

---

## Keyboard Shortcuts
| Key | Action |
|---|---|
| `1` `2` `3` `4` | Focus / unfocus chart panel (toggle) |
| `←` `→` | Change timeframe on the focused panel |
| `Esc` | Unfocus all panels |

---

## Layout

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ◈ HyperliquidMonitor   [2×2][1+3][4R][4C]   1–4 focus · ←→ TF   ●connected│
├─────────────────────────────────────────────────────────────────────────────┤
│  [BTC stat card]   [WTI stat card]   [SPX stat card]   [XYZ100 stat card]   │
├────────────────────────────────────────────┬────────────────────────────────┤
│  [1] BTC        +2.34%  🔔  1m 5m [15m] … │ Markets│Movers│Funding│Corr    │
│  OI: $14.2B  Funding: +0.0120%  Vol: $1.8B │ ─────────────────────────────  │
│  ┌──────────────┐  ┌──────────────┐        │ Markets tab: full coin table   │
│  │ candlestick  │  │ candlestick  │        │ Movers tab: top 5 ↑ / top 5 ↓  │
│  │ volume bars  │  │ volume bars  │        │ Funding tab: 30d funding chart  │
│  └──────────────┘  └──────────────┘        │ Correlation: 4×4 heatmap       │
│  ┌──────────────┐  ┌──────────────┐        │                                 │
│  │              │  │              │        │                                 │
│  └──────────────┘  └──────────────┘        │                                 │
└────────────────────────────────────────────┴────────────────────────────────┘
```

---

## Default Symbols
| Chart | Symbol ID | Display |
|---|---|---|
| 1 | `BTC` | BTC |
| 2 | `cash:WTI` | WTI Oil |
| 3 | `xyz:SPX` | SPX (S&P 500) |
| 4 | `xyz:XYZ100` | XYZ100 (Nasdaq-100) |

If a default symbol is not available, it falls back to `ETH`.  
All selections are saved to `localStorage` and restored on next visit.

---

## Project Structure

```
src/
├── api/
│   ├── hyperliquid.js              # REST client (candles, meta, funding history)
│   └── websocket.js                # Singleton WebSocket manager
├── components/
│   ├── alerts/
│   │   └── AlertBell.jsx           # Per-panel 🔔 alert button + popover
│   ├── chart/
│   │   ├── CandleChart.jsx         # Candlestick + volume histogram
│   │   └── ChartSkeleton.jsx       # Loading animation
│   ├── chartGrid/
│   │   ├── ChartGrid.jsx           # Grid with 4 layout modes
│   │   └── ChartPanel.jsx          # Panel: controls, OI/funding stats, alerts
│   ├── controls/
│   │   ├── SymbolSelector.jsx
│   │   └── TimeframeSelector.jsx
│   ├── correlation/
│   │   └── CorrelationMatrix.jsx   # 4×4 Pearson correlation heatmap
│   ├── funding/
│   │   └── FundingChart.jsx        # 30-day funding rate line chart
│   ├── layout/
│   │   └── LayoutToggle.jsx        # 2×2 / 1+3 / 4R / 4C switcher
│   ├── marketTable/
│   │   ├── MarketTable.jsx
│   │   ├── MarketTableRow.jsx
│   │   └── FundingBadge.jsx
│   ├── rightPanel/
│   │   └── RightPanel.jsx          # Tabbed sidebar (Markets/Movers/Funding/Corr)
│   ├── statsBar/
│   │   └── StatsBar.jsx
│   └── topMovers/
│       └── TopMovers.jsx           # Live top-5 gainers + losers
├── constants/
│   ├── defaultSymbols.js
│   └── intervals.js
├── context/
│   ├── MarketContext.jsx
│   └── PriceContext.jsx
├── hooks/
│   ├── useCandleData.js
│   ├── useKeyboardShortcuts.js
│   ├── useLocalStorage.js
│   └── usePriceAlerts.js           # Alert state, crossing detection, notifications
└── utils/
    ├── candleAdapter.js
    └── formatters.js
```

---

## API

Hyperliquid API is public — no authentication required.
- REST: `https://api.hyperliquid.xyz/info`
- WebSocket: `wss://api.hyperliquid.xyz/ws`

---

## Tech Stack
- [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- [lightweight-charts v4](https://tradingview.github.io/lightweight-charts/) by TradingView
- Vanilla CSS — no external CSS framework
