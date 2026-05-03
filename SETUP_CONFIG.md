# Quick Setup: Config, Password, and Reset Layout

## What Was Added

✅ **config.json** — Central config file for symbols and password
✅ **Password Protection** — Optional password on app load
✅ **Reset Layout Button** — Header button to clear localStorage and restore defaults
✅ **Symbol Configuration** — Edit symbols directly in config.json

## Files Added

```
src/
├── config.json                      # Main config (symbols, password)
├── context/ConfigContext.jsx        # Config provider + hooks
├── components/
│   ├── auth/PasswordPrompt.jsx      # Password dialog
│   └── layout/Header.jsx            # Header with Reset button
```

## How to Use

### 1. Enable Password Protection

Edit `src/config.json`:

```json
{
  "password": "myPassword123",
  "symbols": [...],
  ...
}
```

On app load, users see a password dialog. Enter "myPassword123" to unlock.

To disable: set `"password": null`

### 2. Customize Symbols

Edit the symbols array in `config.json`:

```json
{
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:SP500", "label": "SP500" },
    { "id": "ETH", "label": "ETH" }
  ]
}
```

First 4 symbols become default panels. You can add up to 8 total (for 8-panel layout).

### 3. Use Reset Layout Button

Header has a "Reset Layout" button:
- Click to clear all saved panel settings
- Restores default symbols/timeframes from config.json
- Useful after errors or to restore defaults

## Configuration File Location

`src/config.json` — Edit and reload app to see changes.

> Note: In development, Vite hot-reloads. In production, rebuild/redeploy after config changes.

## Password Security

⚠️ **Client-side only** — Not secure for sensitive data
- Useful for light protection (prevent casual access)
- Password stored in plain text in config.json
- For real security, use server-side auth

## Example: Full Custom Config

```json
{
  "password": "trader2024",
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:SP500", "label": "SP500" },
    { "id": "cash:WTI", "label": "WTI" },
    { "id": "xyz:GOLD", "label": "GOLD" },
    { "id": "ETH", "label": "ETH" },
    { "id": "SOL", "label": "SOL" },
    { "id": "xyz:SILVER", "label": "SILVER" },
    { "id": "AVAX", "label": "AVAX" }
  ],
  "chartCount": 4,
  "timeframes": ["5m", "15m", "1h", "4h", "1D"],
  "defaultTimeframe": "1h",
  "version": "1.0.0"
}
```

## Testing

1. Start dev server: `npm run dev`
2. App loads and checks config.json
3. If password set → shows password prompt
4. If authenticated → shows header with Reset Layout button
5. Click Reset Layout → clears localStorage and reloads
6. Try different symbols in the selector dropdown

## Files Modified

- `src/App.jsx` — Wrapped with ConfigProvider, uses config symbols, added Header + PasswordPrompt
- `src/constants/defaultSymbols.js` — Fixed HIP-3 symbols (xyz:SPX → xyz:SP500), added HIP3_SYMBOLS export
- `src/components/controls/SymbolSelector.jsx` — Added HIP-3 pinned section to dropdown

## Next Steps

- Edit `config.json` to customize symbols/password
- Test password auth by setting a test password
- Test Reset Layout button
- Deploy and commit config to git (with `password: null` in production)
