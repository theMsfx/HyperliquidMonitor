import { formatFunding } from '../../utils/formatters'

/**
 * Displays a funding rate with colour-coded background:
 *   |f| < 0.05%  → muted gray (normal)
 *   |f| >= 0.05% → amber (elevated)
 *   |f| >= 0.10% → red (short) / green (long) — extreme
 */
export default function FundingBadge({ value }) {
  if (value == null || isNaN(value)) return <span style={{ color: '#5a5a6e' }}>—</span>

  const pct = parseFloat(value) * 100   // e.g. 0.0001 → 0.01%
  const abs = Math.abs(pct)
  const positive = pct >= 0

  let color, bg
  if (abs >= 0.10) {
    color = positive ? '#26a69a' : '#ef5350'
    bg    = positive ? 'rgba(38,166,154,0.12)' : 'rgba(239,83,80,0.12)'
  } else if (abs >= 0.05) {
    color = '#f59e0b'
    bg    = 'rgba(245,158,11,0.12)'
  } else {
    color = '#8e8ea0'
    bg    = 'transparent'
  }

  return (
    <span
      style={{
        fontFamily: 'var(--font-mono)',
        fontSize: '11px',
        padding: abs >= 0.05 ? '1px 4px' : '0',
        borderRadius: '3px',
        background: bg,
        color,
        whiteSpace: 'nowrap',
      }}
    >
      {formatFunding(value)}
    </span>
  )
}
