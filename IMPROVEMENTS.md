# Known Limitations & Improvement Ideas

## Current Limitations

### HIP-3 Symbols (Macro/Commodities)
SP500, WTI, GOLD, SILVER, BRENTOIL don't have full market data:
- **Price**: Only available if in WebSocket `allMids` feed (shows "—" if missing)
- **Volume, OI, Funding**: Not returned by Hyperliquid API — always shows "—"
- **Candles**: Load if Hyperliquid accepts the symbol in `candleSnapshot`

**Why**: Hyperliquid's `fetchMeta()` and `fetchMarketData()` only return native perps (BTC, ETH, SOL, etc.). HIP-3 symbols require separate API calls or are unsupported.

**Workaround**: Monitor candlestick movement. Price + change calc still work from WebSocket.

---

## Quick Wins (Easy Improvements)

### 1. Show Symbol Info Tooltip
```
Hover over symbol button → show full ID + "HIP-3 (no market data)" for macros
```
**Why**: Users unclear why no OI/funding shown
**Effort**: 5 min

### 2. Fetch HIP-3 Prices from Web Socket
```
If symbol.includes(':') and livePrice == null → mark as "No price stream"
```
**Why**: Some HIP-3 symbols may broadcast prices in allMids
**Effort**: 15 min

### 3. Color Code Missing Data
```
Stat cards for HIP-3 symbols → slightly dimmed/grayed to show "data unavailable"
```
**Why**: Visual distinction between no data vs 0 value
**Effort**: 10 min

### 4. Add Symbol Groups in Selector
```
Existing: "Macro / Commodity" + "All Perps" sections ✓
Could: Add "Favorites" section at top for quick access
```
**Effort**: 20 min

---

## Medium Improvements (Higher Value)

### 5. Alternative Price Source for HIP-3
Option A: Create backend microservice that fetches HIP-3 prices from external API (CoinGecko, etc.)
```
backend/hl-macro-prices.js → polls external API, broadcasts via WS
```
**Effort**: 1-2 hours

Option B: Use Coingecko API directly in browser (CORS issues likely)
**Effort**: 30 min + CORS setup

### 6. LocalStorage Search History
```
SymbolSelector → remember last 5 symbols selected
Show as pinned section: "Recent"
```
**Effort**: 20 min

### 7. Keyboard Shortcuts Card / Help Modal
```
Press '?' → show all shortcuts + controls
Shortcuts:
  1-6: Focus panel
  ←→: Change timeframe
  Esc: Clear focus
  R: Reset layout
```
**Effort**: 30 min

### 8. Theme Toggle (Dark/Light/Auto)
```
Header button → cycle dark/light/system
Store in localStorage
```
**Effort**: 40 min (update Tailwind config)

### 9. Export Chart Data
```
Right-click chart → "Export candles as CSV"
```
**Effort**: 20 min

---

## Large Improvements (High Impact)

### 10. Multi-Tab Layout
```
Add tabs at bottom: "Dashboard" | "Watchlist" | "Alerts"
Store layout state per tab
```
**Effort**: 2-3 hours

### 11. Drawing Tools on Charts
```
Integrate lightweight-charts drawing plugin
Trend lines, support/resistance, patterns
```
**Effort**: 3-4 hours

### 12. Alerts with Notifications
```
Set price alerts per symbol
Desktop notification + email (optional backend)
```
**Effort**: 2-3 hours (existing AlertBell component)

### 13. Heatmap of Correlations
```
Small widget showing 24h return correlations
BTC vs ETH, BTC vs SP500, etc.
```
**Effort**: 1.5-2 hours

### 14. Volume Profile (Left Side)
```
Volume by price level
Shows support/resistance zones
```
**Effort**: 2-3 hours

### 15. Top Movers Widget
```
Auto-refreshing list of top gainers/losers (24h)
Click to open in new panel
```
**Effort**: 1.5 hours

---

## Backend Features (Requires Server)

### 16. User Accounts + Cloud Sync
```
Save layouts, alerts, watchlists to backend
Sync across devices
```
**Effort**: 5-8 hours

### 17. Market Snapshot Archival
```
Every 1h: store market state (prices, volume, OI)
Historical trend analysis
```
**Effort**: 3-4 hours

### 18. Backtesting Engine
```
Replay past candles + test trading logic
Visual replay of trades
```
**Effort**: 8+ hours

---

## Specific Issues Fixed

### ✅ Fixed: Duplicate Header
- Removed duplicate "HyperliquidMonitor" top line
- Moved Reset Layout button to main header
- Now: Single clean header

### ✅ Fixed: Symbol Display
- StatsBar now shows full symbol ID ("xyz:SP500" not "SP500")
- SymbolSelector now shows full symbol ID
- ChartHeader displays full symbol

### ✅ Issue: Missing Price/Data for HIP-3
- **Root Cause**: Hyperliquid API doesn't return HIP-3 symbols in meta/market endpoints
- **Current Behavior**: Shows "—" gracefully (not broken)
- **Solutions**:
  1. Use WebSocket prices only (limited — not all HIP-3 symbols in allMids)
  2. Add external API backend (moderate complexity)
  3. Document limitation + move to Phase 2

---

## Recommended Roadmap

### Phase 1 (Current) ✓
- [x] HIP-3 symbol fixes
- [x] Config file + password
- [x] Reset Layout button
- [x] Full symbol display

### Phase 2 (Next Sprint)
- [ ] Symbol info tooltip (Quick Win #1)
- [ ] Color code missing data (Quick Win #3)
- [ ] Keyboard shortcuts modal (Medium #7)
- [ ] Search history (Medium #6)

### Phase 3
- [ ] Alternative price source for HIP-3 (Medium #5 Option A)
- [ ] Alerts with notifications (Large #12)
- [ ] Top movers widget (Large #15)

### Phase 4+
- [ ] Multi-tab layout (Large #10)
- [ ] Drawing tools (Large #11)
- [ ] User accounts + cloud sync (Backend #16)

---

## Testing HIP-3 Symbols

### To verify candle data works:
1. Open app
2. Set panel 2 to "xyz:SP500"
3. If candlestick chart loads → Hyperliquid API accepts the symbol ✓
4. If error overlay shows → API doesn't return candles for this symbol

### To debug missing prices:
1. Open DevTools → Network tab
2. Check WebSocket frames → filter "allMids"
3. Search for symbol in message payload
4. If found → price should display; if missing → not in WS feed

---

## Contributing

To implement an improvement:
1. Pick from list above
2. Create feature branch
3. Update CLAUDE.md with any architecture changes
4. Test in browser + mobile
5. Update CONFIG.md if needed
6. Commit with clear message

Questions? Check existing GitHub issues or start a discussion.
