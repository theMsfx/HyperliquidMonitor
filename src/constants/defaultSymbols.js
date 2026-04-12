/**
 * Default symbols for panels 1–8.
 * Any missing symbol (not in Hyperliquid meta) falls back to FALLBACK_SYMBOL.
 */
export const ALL_DEFAULT_SYMBOLS = [
  { id: 'BTC',        label: 'BTC'     },   // panel 1
  { id: 'cash:WTI',   label: 'WTI Oil' },   // panel 2
  { id: 'xyz:SPX',    label: 'SPX'     },   // panel 3
  { id: 'xyz:XYZ100', label: 'XYZ100'  },   // panel 4
  { id: 'ETH',        label: 'ETH'     },   // panel 5
  { id: 'SOL',        label: 'SOL'     },   // panel 6
  { id: 'AVAX',       label: 'AVAX'    },   // panel 7
  { id: 'LINK',       label: 'LINK'    },   // panel 8
]

/** Kept for backward compatibility */
export const DEFAULT_SYMBOLS = ALL_DEFAULT_SYMBOLS.slice(0, 4)

export const FALLBACK_SYMBOL = { id: 'ETH', label: 'ETH' }

export const VALID_CHART_COUNTS = [2, 4, 6, 8]
export const DEFAULT_CHART_COUNT = 4
