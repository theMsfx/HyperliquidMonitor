import { formatPrice, formatPct, formatVolume } from '../../utils/formatters'
import FundingBadge from './FundingBadge'

const cell = {
  padding: '5px 8px',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
}

function displayName(name) {
  const parts = name.split(':')
  return parts[parts.length - 1]
}

export default function MarketTableRow({ coin, ctx, livePrice, isEven }) {
  const price = livePrice != null ? parseFloat(livePrice) : ctx?.markPx
  const prevDay = ctx?.prevDayPx ?? 0
  const change24h = prevDay && price ? ((price - prevDay) / prevDay) * 100 : null

  const rowStyle = {
    display: 'contents',
    fontSize: '12px',
    cursor: 'default',
  }

  const bgStyle = isEven
    ? { background: 'transparent' }
    : { background: 'rgba(255,255,255,0.015)' }

  return (
    <div style={rowStyle}>
      {/* Symbol */}
      <div style={{ ...cell, ...bgStyle, color: '#e8e8ed', fontWeight: 600 }}>
        {displayName(coin)}
        {coin.includes(':') && (
          <span style={{ color: '#5a5a6e', fontSize: '10px', marginLeft: '3px' }}>
            {coin.split(':')[0]}
          </span>
        )}
      </div>

      {/* Price */}
      <div style={{ ...cell, ...bgStyle, fontFamily: 'var(--font-mono)', color: '#e8e8ed', textAlign: 'right' }}>
        {price != null ? formatPrice(price) : '—'}
      </div>

      {/* 24h Δ% */}
      <div
        style={{
          ...cell,
          ...bgStyle,
          fontFamily: 'var(--font-mono)',
          textAlign: 'right',
          color: change24h == null ? '#5a5a6e' : change24h >= 0 ? '#26a69a' : '#ef5350',
        }}
      >
        {change24h != null ? formatPct(change24h) : '—'}
      </div>

      {/* Volume */}
      <div style={{ ...cell, ...bgStyle, color: '#8e8ea0', textAlign: 'right' }}>
        {formatVolume(ctx?.dayNtlVlm)}
      </div>

      {/* Funding */}
      <div style={{ ...cell, ...bgStyle, textAlign: 'right' }}>
        <FundingBadge value={ctx?.funding} />
      </div>

      {/* OI */}
      <div style={{ ...cell, ...bgStyle, color: '#8e8ea0', textAlign: 'right' }}>
        {formatVolume(ctx?.openInterest != null && ctx?.markPx != null
          ? ctx.openInterest * ctx.markPx
          : null)}
      </div>
    </div>
  )
}
