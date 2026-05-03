import { useMarket } from '../../context/MarketContext'
import { useLivePrice } from '../../context/PriceContext'
import { formatPrice, formatPct, formatVolume, formatFunding } from '../../utils/formatters'

const styles = {
  bar: {
    display: 'flex',
    gap: '6px',
    padding: '6px 8px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    overflowX: 'auto',
    background: '#141417',
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '3px',
    padding: '6px 12px',
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '5px',
    minWidth: '160px',
    flex: '1 1 0',
  },
  cardTop: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px',
  },
  symbol: {
    fontSize: '11px',
    fontWeight: 700,
    color: '#8e8ea0',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  change: {
    fontSize: '11px',
    fontWeight: 600,
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '15px',
    fontWeight: 600,
    color: '#e8e8ed',
    letterSpacing: '-0.01em',
  },
  cardBottom: {
    display: 'flex',
    gap: '12px',
    marginTop: '1px',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
  },
  statLabel: {
    fontSize: '9px',
    color: '#5a5a6e',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  statValue: {
    fontSize: '11px',
    color: '#8e8ea0',
    fontFamily: 'var(--font-mono)',
  },
}

function displayName(id) {
  // Show full symbol ID: "xyz:SP500", "cash:WTI", "BTC"
  return id || ''
}

function StatCard({ symbol }) {
  const { marketData } = useMarket()
  const livePrice = useLivePrice(symbol)
  const mkt = marketData[symbol]

  const price = livePrice != null ? parseFloat(livePrice) : mkt?.markPx
  const prevDay = mkt?.prevDayPx ?? 0
  const change24h = prevDay && price ? ((price - prevDay) / prevDay) * 100 : null
  const isUp = change24h != null && change24h >= 0

  // HIP-3 symbols have no market data — dim the card
  const isHip3 = symbol?.includes(':')
  const hasMarketData = mkt != null
  const isDimmed = isHip3 && !hasMarketData

  return (
    <div style={{ ...styles.card, opacity: isDimmed ? 0.65 : 1 }}>
      <div style={styles.cardTop}>
        <span style={styles.symbol}>{displayName(symbol)}</span>
        {change24h != null && (
          <span style={{ ...styles.change, color: isUp ? '#26a69a' : '#ef5350' }}>
            {formatPct(change24h)}
          </span>
        )}
      </div>

      <div style={styles.price}>
        {price != null ? formatPrice(price) : '—'}
      </div>

      <div style={styles.cardBottom}>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Volume</span>
          <span style={styles.statValue}>{formatVolume(mkt?.dayNtlVlm)}</span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>Funding</span>
          <span
            style={{
              ...styles.statValue,
              color: mkt?.funding != null
                ? Math.abs(mkt.funding * 100) >= 0.1
                  ? mkt.funding >= 0 ? '#26a69a' : '#ef5350'
                  : Math.abs(mkt.funding * 100) >= 0.05
                    ? '#f59e0b'
                    : '#8e8ea0'
                : '#5a5a6e',
            }}
          >
            {mkt?.funding != null ? formatFunding(mkt.funding) : '—'}
          </span>
        </div>
        <div style={styles.stat}>
          <span style={styles.statLabel}>OI</span>
          <span style={styles.statValue}>
            {mkt?.openInterest != null && mkt?.markPx != null
              ? formatVolume(mkt.openInterest * mkt.markPx)
              : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}

/**
 * Horizontal bar showing stat cards for the 4 currently displayed symbols.
 * @param {Array} panels — [{symbol, interval}, ...]
 */
export default function StatsBar({ panels }) {
  return (
    <div style={styles.bar}>
      {panels.map((p, i) => (
        <StatCard key={i} symbol={p.symbol} />
      ))}
    </div>
  )
}
