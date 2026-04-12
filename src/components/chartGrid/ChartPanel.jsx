import { useMarket } from '../../context/MarketContext'
import { useLivePrice } from '../../context/PriceContext'
import { useCandleData } from '../../hooks/useCandleData'
import CandleChart from '../chart/CandleChart'
import SymbolSelector from '../controls/SymbolSelector'
import TimeframeSelector from '../controls/TimeframeSelector'
import { formatPrice, formatPct } from '../../utils/formatters'

const styles = {
  panel: {
    display: 'flex',
    flexDirection: 'column',
    background: '#141417',
    border: '1px solid #2e2e38',
    borderRadius: '6px',
    overflow: 'hidden',
    minHeight: 0,
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 10px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  priceBlock: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '6px',
    marginLeft: '4px',
    flex: 1,
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    fontWeight: 600,
    color: '#e8e8ed',
  },
  change: {
    fontSize: '12px',
    fontWeight: 500,
  },
  chartArea: {
    flex: 1,
    minHeight: 0,
    position: 'relative',
  },
  loading: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#5a5a6e',
    fontSize: '12px',
    background: '#141417',
  },
  error: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#5a5a6e',
    fontSize: '12px',
    gap: '4px',
  },
  errorLabel: {
    color: '#ef5350',
    fontSize: '11px',
  },
}

function displayLabel(id) {
  if (!id) return ''
  const parts = id.split(':')
  return parts[parts.length - 1]
}

export default function ChartPanel({ symbol, interval, onSymbolChange, onIntervalChange }) {
  const { marketData } = useMarket()
  const livePrice = useLivePrice(symbol)
  const { candles, isLoading, error, registerUpdateCallback } = useCandleData(symbol, interval)

  const mkt = marketData[symbol]
  const currentPrice = livePrice != null ? parseFloat(livePrice) : mkt?.markPx
  const prevDayPx    = mkt?.prevDayPx ?? 0
  const change24h    = prevDayPx && currentPrice
    ? ((currentPrice - prevDayPx) / prevDayPx) * 100
    : null

  return (
    <div style={styles.panel}>
      {/* Header */}
      <div style={styles.header}>
        <SymbolSelector value={symbol} onChange={onSymbolChange} />

        <div style={styles.priceBlock}>
          <span style={styles.price}>
            {currentPrice != null ? formatPrice(currentPrice) : '—'}
          </span>
          {change24h != null && (
            <span
              style={{
                ...styles.change,
                color: change24h >= 0 ? '#26a69a' : '#ef5350',
              }}
            >
              {formatPct(change24h)}
            </span>
          )}
        </div>

        <TimeframeSelector value={interval} onChange={onIntervalChange} />
      </div>

      {/* Chart area */}
      <div style={styles.chartArea}>
        {isLoading && (
          <div style={styles.loading}>Loading {displayLabel(symbol)}…</div>
        )}
        {!isLoading && error && (
          <div style={styles.error}>
            <span style={styles.errorLabel}>No data</span>
            <span>{displayLabel(symbol)} / {interval}</span>
          </div>
        )}
        {/* Chart is always rendered (imperative lifecycle) — hidden behind overlay when loading */}
        <CandleChart
          candles={candles}
          registerUpdateCallback={registerUpdateCallback}
        />
      </div>
    </div>
  )
}
