# HyperliquidMonitor

A real-time professional trading dashboard for Hyperliquid perpetuals — 2 to 8 configurable candlestick charts, live market data, sortable market table, top movers, funding history, correlation matrix, and price alerts.

---

## Prerequisites

- **Node.js 18+** — [Download](https://nodejs.org/)
- **npm 9+** (bundled with Node.js)
- Internet access (connects to Hyperliquid public API — no key required)

---

## Installation

```bash
cd "HyperliquidMonitor"
npm install
npm run dev          # http://localhost:5173
```

```bash
npm run build        # production build → dist/
npm run preview      # serve production build locally
```

---

## Header Controls

```
◈ HyperliquidMonitor | Charts [4 ▾] | All: 1m 5m [15m] 1h 4h 1D |  1–4 focus ←→ TF Esc | Stats ▲ | Sidebar ▐ | ● connected
```

| Control | Function |
|---|---|
| **Charts `[N ▾]`** | Switch between 2 / 4 / 6 / 8 chart panels. Grid adapts automatically. Existing panel settings are preserved when expanding. |
| **All `1m … 1D`** | Set all chart panels to the same timeframe at once. Button highlights only when all panels share the same TF (dim = mixed). |
| **Stats `▲ / ▼`** | Show / hide the stats bar. Persisted across sessions. |
| **Sidebar `▐ / ▏`** | Show / hide the right panel. Persisted across sessions. |
| **`● connected`** | WebSocket status: green = live, amber = reconnecting, red = offline. |

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `1` … `N` | Focus / unfocus panel N (N = current chart count) |
| `←` `→` | Change timeframe on the focused panel |
| `Esc` | Clear panel focus |

---

## Chart Layouts

| Count | Grid |
|---|---|
| **2** | 2 columns × 1 row |
| **4** | 2 columns × 2 rows (default) |
| **6** | 3 columns × 2 rows |
| **8** | 4 columns × 2 rows |

---

## Features by Phase

### Phase 1–3 — Core Charts
- Candlestick + volume histogram per panel (TradingView lightweight-charts)
- Per-panel symbol selector (searchable, full Hyperliquid coin list)
- Per-panel timeframe selector (1m / 5m / 15m / 1h / 4h / 1D)
- Live prices via WebSocket allMids (~1s)
- 24h Δ% in chart header
- Loading skeletons + error states
- localStorage persistence (symbols, intervals, count, toggles)

### Phase 2 — Market Overview
- **Stats bar** — live price, 24h Δ%, volume, funding, OI per displayed symbol
- **Market table** — all Hyperliquid perps, sortable by any column
- **Funding badges** — gray → amber (≥0.05%) → red/green (≥0.10%)

### Phase 3 — Polish
- Volume sub-chart (direction-coloured bars)
- Animated loading skeleton
- localStorage persistence across sessions
- Keyboard shortcuts with panel focus highlight

### Phase 4 — Advanced Tools
- **OI + Funding stats row** in each chart panel header
- **Price alerts** (🔔 per panel) — above/below triggers → browser notification + localStorage
- **Top Movers tab** — live top-5 gainers + top-5 losers
- **Funding History tab** — 30-day lightweight-charts line chart per symbol
- **Correlation tab** — 60-day Pearson correlation heatmap (up to 6 symbols)

### Phase 5 — Dashboard Controls (current)
- Chart count dropdown (2/4/6/8)
- Global timeframe setter
- Stats bar + sidebar independent toggles
- Adaptive grid for all counts

---

## Default Symbols

| Panel | Symbol ID | Display |
|---|---|---|
| 1 | `BTC` | BTC |
| 2 | `cash:WTI` | WTI Oil |
| 3 | `xyz:SPX` | SPX |
| 4 | `xyz:XYZ100` | XYZ100 |
| 5 | `ETH` | ETH |
| 6 | `SOL` | SOL |
| 7 | `AVAX` | AVAX |
| 8 | `LINK` | LINK |

Unknown symbols fall back to `ETH`. All selections are saved to `localStorage`.

---

## Project Structure

```
src/
├── api/
│   ├── hyperliquid.js              # REST client
│   └── websocket.js                # Singleton WS manager
├── components/
│   ├── alerts/AlertBell.jsx        # Per-panel 🔔 price alert popover
│   ├── chart/
│   │   ├── CandleChart.jsx         # Candlestick + volume histogram
│   │   └── ChartSkeleton.jsx       # Loading animation
│   ├── chartGrid/
│   │   ├── ChartGrid.jsx           # Adaptive grid (2/4/6/8)
│   │   └── ChartPanel.jsx          # Panel: header, OI/funding stats, chart
│   ├── controls/
│   │   ├── SymbolSelector.jsx
│   │   └── TimeframeSelector.jsx
│   ├── correlation/CorrelationMatrix.jsx
│   ├── funding/FundingChart.jsx
│   ├── layout/
│   │   ├── ChartCountSelector.jsx  # 2/4/6/8 dropdown
│   │   └── GlobalTimeframeSelector.jsx
│   ├── marketTable/
│   │   ├── MarketTable.jsx
│   │   ├── MarketTableRow.jsx
│   │   └── FundingBadge.jsx
│   ├── rightPanel/RightPanel.jsx   # Tabbed sidebar
│   ├── statsBar/StatsBar.jsx
│   └── topMovers/TopMovers.jsx
├── constants/
│   ├── defaultSymbols.js           # 8 default symbols + counts
│   └── intervals.js
├── context/
│   ├── MarketContext.jsx
│   └── PriceContext.jsx
├── hooks/
│   ├── useCandleData.js
│   ├── useKeyboardShortcuts.js
│   ├── useLocalStorage.js
│   └── usePriceAlerts.js
└── utils/
    ├── candleAdapter.js
    └── formatters.js
```

---

## Roadmap (Phase 6 suggestions)

See `PRD.md` → "Proposed Phase 6" for the full list. Highlights:

| Feature | Trader Value |
|---|---|
| **Order Book (L2 Depth)** | Spot walls, thin books, spoofing — #1 entry/exit tool |
| **Trades Tape** | Read market aggression; large prints precede moves |
| **CVD (Cumulative Volume Delta)** | Divergences flag exhaustion and manipulation |
| **VWAP + Bands** | Institutional reference — where smart money benchmarks |
| **Liquidation Level Estimator** | Know where cascades happen before they do |
| **Multi-TF Summary Row** | Instant trend alignment check across 1h/4h/1D/1W |
| **Watchlist** | Click-to-load into focused panel |
| **Session P&L Tracker** | Paper trade with live prices, review mistakes intraday |
| **ATR Regime Badge** | Vol regime drives position sizing and stop placement |
| **Funding Heatmap** | All coins, all time buckets — spot squeeze candidates |

---

## API

- REST: `https://api.hyperliquid.xyz/info`
- WebSocket: `wss://api.hyperliquid.xyz/ws`
- No authentication required.

## Tech Stack

- [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- [lightweight-charts v4](https://tradingview.github.io/lightweight-charts/) by TradingView
- Vanilla CSS — no CSS framework, minimal bundle
