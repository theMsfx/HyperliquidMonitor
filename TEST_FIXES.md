# Test the Fixes

## What Changed

1. ✅ **Removed duplicate header** — Single header now
2. ✅ **Reset Layout button moved** — Now in main header (after WS status dot)
3. ✅ **Full symbol display** — Stats bar + selector show "xyz:SP500" not just "SP500"
4. ✅ **Missing data handled** — Shows "—" gracefully for HIP-3 symbols without market data
5. ✅ **Config hotload** — Edit config.json on server, reload browser to see changes

---

## Test Checklist

### Header & Navigation
- [ ] App loads with single header (no duplicates)
- [ ] Header shows: Logo | Chart Count | TF | Hint | Stats | Sidebar | WS Status | **Reset** 
- [ ] Reset Layout button visible and clickable
- [ ] Click Reset → clears all panels → resets to default layout

### Symbol Display
- [ ] Stats bar shows "xyz:SP500" (full symbol, not "SP500")
- [ ] Stats bar shows "cash:WTI" (full symbol)
- [ ] Stats bar shows "BTC" (native symbols work)
- [ ] SymbolSelector button shows full symbol ID
- [ ] Dropdown shows "MACRO / COMMODITY" section with HIP-3 symbols

### Missing Market Data (Expected Behavior)
- [ ] SP500 chart loads candles (if data exists)
- [ ] SP500 stats show "—" for Volume/OI/Funding (no data from API)
- [ ] SP500 price shows "—" if not in WebSocket feed
- [ ] WTI chart loads candles
- [ ] WTI stats show "—" for market details
- [ ] GOLD chart loads (may have no data, shows error overlay)

### Config & Password
- [ ] Edit config.json: set `"password": "test123"`
- [ ] Reload app
- [ ] Password prompt appears
- [ ] Enter "test123" → unlocks
- [ ] Enter wrong password → shows error
- [ ] Change config back to `"password": null`
- [ ] Reload → no prompt

### Mobile / Responsive
- [ ] Stats bar scrollable on small screens
- [ ] Reset button still visible on mobile
- [ ] Symbol display fits (may truncate long symbols)

### Browser Console
- [ ] No JavaScript errors
- [ ] WebSocket connected (green dot in header)
- [ ] Check Network tab → API calls successful

---

## Expected Results

### Before Fix (Current):
```
❌ Two headers shown
❌ Reset button in separate top header
❌ Stats show "SP500" not "xyz:SP500"
❌ Price/OI missing for HIP-3 (confusing)
```

### After Fix (Now):
```
✅ Single clean header
✅ Reset button integrated (after WS status)
✅ Stats show "xyz:SP500" (clear which symbol)
✅ Missing data shows "—" (graceful degradation)
✅ Charts still load (important for HIP-3)
```

---

## Known Issues (Not Fixed)

### HIP-3 Symbols Have No Market Data
- **Cause**: Hyperliquid API doesn't return HIP-3 in meta/market endpoints
- **Result**: Price, Volume, OI, Funding show "—"
- **Expected**: Yes, this is correct behavior
- **Workaround**: Monitor candles + live price (if in WS feed)

### Live Price May Not Show for HIP-3
- **If symbol not in WebSocket `allMids`**: Price shows "—"
- **If symbol in `allMids`**: Price displays normally
- **Cannot fix without**: External API backend or Hyperliquid adding support

---

## Quick Test Script

### Terminal
```bash
cd HyperliquidMonitor
npm run dev
# App loads at http://localhost:5173
```

### Browser
1. Open http://localhost:5173
2. Check header: should be single line with controls
3. Look for "Reset" button on far right
4. Stats bar shows full symbols: "xyz:SP500", "cash:WTI", etc.
5. Click Reset → layout clears
6. Change one symbol to GOLD
7. Verify stats show "xyz:GOLD" with "—" for market data
8. Check candles load (or show "No data available")

---

## Debugging

### Issue: Stats still show "SP500" not "xyz:SP500"
```bash
# Check if files were updated
cat src/components/statsBar/StatsBar.jsx | grep "displayName"
# Should show: function displayName(id) { return id || '' }
```

### Issue: Reset button doesn't show
```bash
# Check if App.jsx has the button
grep -n "Reset" src/App.jsx
# Should find lines with: <button ... onClick={resetLayout}
```

### Issue: Config.json not loading
```bash
# Browser DevTools → Network → filter "config.json"
# Check: HTTP 200, Content-Type: application/json
# If 404: File may not exist in dist/ after build
```

### Issue: HIP-3 symbols show no candles
```bash
# Browser Console
console.log('Checking symbol: xyz:SP500')
# Try manual candleSnapshot API call
fetch('https://api.hyperliquid.xyz/info', {
  method: 'POST',
  body: JSON.stringify({
    type: 'candleSnapshot',
    req: { coin: 'xyz:SP500', interval: '15m', startTime: Date.now() - 86400000, endTime: Date.now() }
  })
}).then(r => r.json()).then(d => console.log(d))
# If returns data → candles should load
# If returns error → Hyperliquid doesn't support this symbol
```

---

## Next Steps

1. **Test locally** → npm run dev
2. **Verify all fixes** → use checklist above
3. **Deploy** → follow DEPLOY_QUICK.md
4. **Monitor** → watch error logs
5. **Report** → any issues found

---

## If Issues Found

### Fix Header Duplication
- Ensure Header component is not imported/rendered twice
- Check App.jsx only has one `<header>` tag

### Fix Symbol Display
- Verify displayName functions are updated (removed label stripping)
- Clear browser cache: Ctrl+Shift+Del

### Fix Config Loading
- Ensure config.json is in /public or dist/
- Check fetch path: `/src/config.json` or `/config.json`
- Verify JSON syntax: `jq src/config.json`

---

## Success Criteria

All of these should be true:
- [ ] Single header visible
- [ ] Reset button present + working
- [ ] Full symbols displayed (xyz:SP500, not SP500)
- [ ] Stats show "—" for HIP-3 market data
- [ ] Candles load for HIP-3 (even without other data)
- [ ] Password protection works (if configured)
- [ ] No console errors
- [ ] WebSocket connected (green dot)

If all green → fixes are working! 🎉
