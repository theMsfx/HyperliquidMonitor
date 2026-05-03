/**
 * Default symbols for panels 1–8.
 * Any missing symbol (not in Hyperliquid meta) falls back to FALLBACK_SYMBOL.
 */
export const ALL_DEFAULT_SYMBOLS = [
  { id: 'BTC',        label: 'BTC'    },   // panel 1
  { id: 'xyz:SP500',  label: 'SP500'  },   // panel 2
  { id: 'cash:WTI',   label: 'WTI'   },   // panel 3
  { id: 'xyz:XYZ100', label: 'XYZ100' },   // panel 4
  { id: 'ETH',        label: 'ETH'   },   // panel 5
  { id: 'SOL',        label: 'SOL'   },   // panel 6
  { id: 'xyz:GOLD',   label: 'GOLD'  },   // panel 7
  { id: 'xyz:SILVER', label: 'SILVER' },   // panel 8
]

/** Kept for backward compatibility */
export const DEFAULT_SYMBOLS = ALL_DEFAULT_SYMBOLS.slice(0, 4)

export const FALLBACK_SYMBOL = { id: 'ETH', label: 'ETH' }

export const VALID_CHART_COUNTS = [2, 4, 6, 8]
export const DEFAULT_CHART_COUNT = 4

/**
 * Known HIP-3 macro/commodity perps on Hyperliquid.
 * These are NOT returned by fetchMeta() but are valid tradeable instruments.
 * Used to populate the SymbolSelector pinned section and skip meta validation.
 */
export const HIP3_SYMBOLS = [
  { id: 'xyz:SP500',    label: 'SP500',    group: 'Equity' },
  { id: 'xyz:XYZ100',   label: 'XYZ100',   group: 'Equity' },
  { id: 'cash:WTI',     label: 'WTI',      group: 'Energy' },
  { id: 'xyz:BRENTOIL', label: 'BRENTOIL', group: 'Energy' },
  { id: 'xyz:CL',       label: 'CL',       group: 'Energy' },
  { id: 'xyz:GOLD',     label: 'GOLD',     group: 'Metal'  },
  { id: 'xyz:SILVER',   label: 'SILVER',   group: 'Metal'  },
]
