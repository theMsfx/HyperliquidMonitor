# Configuration Guide

HyperliquidMonitor uses a `config.json` file to manage symbols, settings, and optional password protection.

## config.json Structure

```json
{
  "password": null,
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:SP500", "label": "SP500" },
    { "id": "cash:WTI", "label": "WTI" },
    { "id": "xyz:XYZ100", "label": "XYZ100" },
    { "id": "ETH", "label": "ETH" },
    { "id": "SOL", "label": "SOL" },
    { "id": "xyz:GOLD", "label": "GOLD" },
    { "id": "xyz:SILVER", "label": "SILVER" }
  ],
  "chartCount": 4,
  "timeframes": ["1m", "5m", "15m", "1h", "4h", "1D"],
  "defaultTimeframe": "15m",
  "version": "1.0.0"
}
```

## Configuration Options

### password
- **Type**: `string | null`
- **Default**: `null` (no password required)
- **Usage**: Set to any string to enable password protection on app load
- **Example**: `"password": "mySecretKey"`

When a password is set, users are prompted to enter it before accessing the dashboard. The prompt appears on page load and blocks interaction until the correct password is entered.

### symbols
- **Type**: `Array<{id: string, label: string}>`
- **Default**: 8 symbols (BTC, SP500, WTI, XYZ100, ETH, SOL, GOLD, SILVER)
- **Usage**: Defines the available symbols for the 8 panel slots
- **id**: Hyperliquid symbol identifier (e.g., "BTC", "xyz:SP500", "cash:WTI")
- **label**: Display label in the UI

You can add, remove, or reorder symbols. The first 4 are default panel symbols on app startup.

### chartCount
- **Type**: `number`
- **Default**: `4`
- **Valid**: `2, 4, 6, 8`
- **Usage**: Initial number of displayed chart panels

### timeframes
- **Type**: `Array<string>`
- **Default**: `["1m", "5m", "15m", "1h", "4h", "1D"]`
- **Usage**: Available candlestick timeframe options

### defaultTimeframe
- **Type**: `string`
- **Default**: `"15m"`
- **Usage**: Initial timeframe for all charts on first load

## Usage Examples

### Enable Password Protection

Edit `src/config.json`:
```json
{
  "password": "trader123",
  "symbols": [
    ...
  ]
}
```

On app load, a password prompt appears. User must enter "trader123" to access the dashboard.

### Customize Symbols

Add or remove symbols as needed:
```json
{
  "symbols": [
    { "id": "BTC", "label": "BTC" },
    { "id": "xyz:GOLD", "label": "GOLD" },
    { "id": "xyz:SILVER", "label": "SILVER" },
    { "id": "SOL", "label": "SOL" }
  ]
}
```

### Set Default Layout

Change initial chart count:
```json
{
  "chartCount": 6
}
```

## Reset Layout Button

A "Reset Layout" button appears in the header. Clicking it:
1. Clears all saved panel configurations from localStorage
2. Reloads the page
3. Restores default symbol/timeframe layout from config.json

Useful for resetting after experimentation or to restore defaults after an error state.

## Security Notes

- **Client-side only**: Password is checked in browser JavaScript. NOT secure for sensitive data.
- **Use case**: Light protection against casual access, not security.
- **Production**: For real security, implement server-side authentication.
- **Storage**: Password is stored in plain text in config.json. Never commit sensitive passwords to git.

## Persisted User Settings

Beyond config.json, the app saves per-user settings in localStorage:
- Selected symbols per panel
- Timeframes per panel
- UI visibility (stats bar, sidebar)
- Chart count

These persist across page reloads, but are cleared by the Reset Layout button.

## Adding New Symbols

HIP-3 macro/commodity symbols use the format `dex:TICKER`:
- `xyz:SP500` — S&P 500
- `cash:WTI` — WTI Crude Oil
- `xyz:GOLD` — Gold
- `xyz:SILVER` — Silver
- `xyz:BRENTOIL` — Brent Crude
- `xyz:CL` — Crude Light

Native Hyperliquid perps use uppercase tickers: `BTC`, `ETH`, `SOL`, etc.

Add new symbols to config.json and they'll appear in the symbol selector dropdown in the "Macro / Commodity" or "All Perps" sections.
