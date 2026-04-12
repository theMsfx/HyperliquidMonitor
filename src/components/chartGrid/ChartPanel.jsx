import { useMarket } from '../../context/MarketContext'
import { useLivePrice } from '../../context/PriceContext'
import { useCandleData } from '../../hooks/useCandleData'
import CandleChart from '../chart/CandleChart'
import ChartSkeleton from '../chart/ChartSkeleton'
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
    transition: 'border-color 0.15s',
  },
  panelFocused: {
    border: '1px solid #26a69a',
    boxShadow: '0 0 0 1px rgba(38,166,154,0.2)',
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
  panelIndex: {
    fontSize: '10px',
    fontWeight: 700,
    color: '#5a5a6e',
    background: '#26262d',
    borderRadius: '3px',
    padding: '1px 5px',
    letterSpacing: '0.04em',
    flexShrink: 0,
  },
  panelIndexFocused: {
    background: '#26a69a',
    color: '#0d0d0f',
  },
  priceBlock: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '6px',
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
  errorOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#5a5a6e',
    fontSize: '12px',
    gap: '6px',
    background: '#141417',
    zIndex: 2,
  },
  errorIcon: {
    fontSize: '20px',
    opacity: 0.4,
  },
  errorText: {
    color: '#ef5350',
    fontSize: '12px',
    fontWeight: 600,
  },
  errorSub: {
    color: '#5a5a6e',
    fontSize: '11px',
  },
}

function displayLabel(id) {
  if (!id) return ''
  return id.split(':').pop()
}

export default function ChartPanel({
  symbol,
  interval,
  panelIndex,
  isFocused,
  onSymbolChange,
  onIntervalChange,
  onFocus,
}) {
  const { marketData } = useMarket()
  const livePrice = useLivePrice(symbol)
  const { candles, isLoading, error, registerUpdateCallback } = useCandleData(symbol, interval)

  const mkt         = marketData[symbol]
  const currentPrice = livePrice != null ? parseFloat(livePrice) : mkt?.markPx
  const prevDayPx    = mkt?.prevDayPx ?? 0
  const change24h    = prevDayPx && currentPrice
    ? ((currentPrice - prevDayPx) / prevDayPx) * 100
    : null

  return (
    <div
      style={{ ...styles.panel, ...(isFocused ? styles.panelFocused : {}) }}
      onClick={onFocus}
    >
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div style={styles.header}>
        {/* Panel index badge (keyboard shortcut hint) */}
        <span
          style={{
            ...styles.panelIndex,
            ...(isFocused ? styles.panelIndexFocused : {}),
          }}
        >
          {panelIndex + 1}
        </span>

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

      {/* ── Chart area ──────────────────────────────────────────────── */}
      <div style={styles.chartArea}>
        {/* Loading skeleton */}
        {isLoading && <ChartSkeleton />}

        {/* Error state */}
        {!isLoading && error && (
          <div style={styles.errorOverlay}>
            <span style={styles.errorIcon}>⚠</span>
            <span style={styles.errorText}>No data available</span>
            <span style={styles.errorSub}>{displayLabel(symbol)} / {interval}</span>
          </div>
        )}

        {/* Chart is always mounted (imperative lifecycle) */}
        <CandleChart
          candles={candles}
          registerUpdateCallback={registerUpdateCallback}
        />
      </div>
    </div>
  )
}
