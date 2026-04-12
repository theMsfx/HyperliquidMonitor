/**
 * Format a price with appropriate decimal places.
 * High-priced assets (>1000) use 2 decimals; low-priced use up to 6.
 */
export function formatPrice(value) {
  if (value == null || isNaN(value)) return '—'
  const n = parseFloat(value)
  if (n >= 10000) return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (n >= 1000)  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (n >= 1)     return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
  return n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 })
}

/**
 * Format a percentage change with sign and 2 decimals.
 * Returns e.g. "+2.34%" or "-1.05%"
 */
export function formatPct(value) {
  if (value == null || isNaN(value)) return '—'
  const n = parseFloat(value)
  const sign = n >= 0 ? '+' : ''
  return `${sign}${n.toFixed(2)}%`
}

/**
 * Format a funding rate as a percentage with 4 decimals.
 * Hyperliquid returns funding as a decimal (e.g. 0.0001 = 0.01%)
 */
export function formatFunding(value) {
  if (value == null || isNaN(value)) return '—'
  const pct = parseFloat(value) * 100
  const sign = pct >= 0 ? '+' : ''
  return `${sign}${pct.toFixed(4)}%`
}

/**
 * Format a volume/notional value in compact notation.
 * e.g. 12_300_000 → "$12.3M"
 */
export function formatVolume(value) {
  if (value == null || isNaN(value)) return '—'
  const n = parseFloat(value)
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  return `$${n.toFixed(2)}`
}
