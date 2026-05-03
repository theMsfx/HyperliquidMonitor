import { useMarket } from '../../context/MarketContext'
import { useLivePrice } from '../../context/PriceContext'
import { useConfig } from '../../context/ConfigContext'
import { useCandleData } from '../../hooks/useCandleData'
import CandleChart from '../chart/CandleChart'
import ChartSkeleton from '../chart/ChartSkeleton'
import SymbolSelector from '../controls/SymbolSelector'
import TimeframeSelector from '../controls/TimeframeSelector'
import AlertBell from '../alerts/AlertBell'
import { formatPrice, formatPct, formatVolume } from '../../utils/formatters'

const styles = {
  panel: {
    display: 'flex',
    flexDirection: 'column',
    background: '#141417',
    border: '1px solid #2e2e38',
    borderRadius: '6px',
    overflow: 'hidden',
    height: '100%',
    transition: 'border-color 0.15s',
  },
  panelFocused: {
    border: '1px solid #26a69a',
    boxShadow: '0 0 0 1px rgba(38,166,154,0.15)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '5px 8px',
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
    gap: '5px',
    flex: 1,
    minWidth: 0,
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    fontWeight: 600,
    color: '#e8e8ed',
    whiteSpace: 'nowrap',
  },
  change: {
    fontSize: '11px',
    fontWeight: 500,
    whiteSpace: 'nowrap',
  },
  statRow: {
    display: 'flex',
    gap: '8px',
    padding: '3px 8px',
    borderBottom: '1px solid #1c1c21',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  stat: {
    display: 'flex',
    gap: '3px',
    alignItems: 'center',
    fontSize: '10px',
  },
  statLabel: { color: '#5a5a6e', letterSpacing: '0.04em', textTransform: 'uppercase' },
  statValue: { color: '#8e8ea0', fontFamily: 'var(--font-mono)' },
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
    gap: '6px',
    background: '#141417',
    zIndex: 2,
  },
  errorIcon:  { fontSize: '20px', opacity: 0.4 },
  errorText:  { color: '#ef5350', fontSize: '12px', fontWeight: 600 },
  errorSub:   { color: '#5a5a6e', fontSize: '11px' },
}

export default function ChartPanel({
  symbol,
  interval,
  panelIndex,
  isFocused,
  onSymbolChange,
  onIntervalChange,
  onFocus,
  activeIndicators,
}) {
  const { marketData } = useMarket()
  const { config } = useConfig()
  const livePrice = useLivePrice(symbol)
  const { candles, isLoading, error, registerUpdateCallback } = useCandleData(symbol, interval)

  const mkt          = marketData[symbol]
  const currentPrice = livePrice != null ? parseFloat(livePrice) : mkt?.markPx
  const prevDayPx    = mkt?.prevDayPx ?? 0
  const change24h    = prevDayPx && currentPrice
    ? ((currentPrice - prevDayPx) / prevDayPx) * 100
    : null

  // OI in USD: openInterest (contracts) × markPx
  const oiUsd = mkt?.openInterest != null && mkt?.markPx != null
    ? mkt.openInterest * mkt.markPx
    : null

  return (
    <div
      style={{ ...styles.panel, ...(isFocused ? styles.panelFocused : {}) }}
      onClick={onFocus}
    >
      {/* ── Main header row ─────────────────────────────────────────── */}
      <div style={styles.header}>
        <span style={{ ...styles.panelIndex, ...(isFocused ? styles.panelIndexFocused : {}) }}>
          {panelIndex + 1}
        </span>

        <SymbolSelector value={symbol} onChange={onSymbolChange} />

        <div style={styles.priceBlock}>
          <span style={styles.price}>
            {currentPrice != null ? formatPrice(currentPrice) : '—'}
          </span>
          {change24h != null && (
            <span style={{ ...styles.change, color: change24h >= 0 ? '#26a69a' : '#ef5350' }}>
              {formatPct(change24h)}
            </span>
          )}
        </div>

        {/* Alert bell — stops click propagation to prevent focusing the panel */}
        <div onClick={e => e.stopPropagation()}>
          <AlertBell symbol={symbol} />
        </div>

        <TimeframeSelector value={interval} onChange={onIntervalChange} />
      </div>

      {/* ── Secondary stats row (OI + Funding) ──────────────────────── */}
      {mkt && (
        <div style={styles.statRow}>
          {oiUsd != null && (
            <div style={styles.stat}>
              <span style={styles.statLabel}>OI</span>
              <span style={styles.statValue}>{formatVolume(oiUsd)}</span>
            </div>
          )}
          {mkt.funding != null && (
            <div style={styles.stat}>
              <span style={styles.statLabel}>Funding</span>
              <span style={{
                ...styles.statValue,
                color: Math.abs(mkt.funding * 100) >= 0.10
                  ? mkt.funding >= 0 ? '#26a69a' : '#ef5350'
                  : Math.abs(mkt.funding * 100) >= 0.05 ? '#f59e0b' : '#8e8ea0',
              }}>
                {mkt.funding >= 0 ? '+' : ''}{(mkt.funding * 100).toFixed(4)}%
              </span>
            </div>
          )}
          {mkt.dayNtlVlm != null && (
            <div style={styles.stat}>
              <span style={styles.statLabel}>Vol</span>
              <span style={styles.statValue}>{formatVolume(mkt.dayNtlVlm)}</span>
            </div>
          )}
        </div>
      )}

      {/* ── Chart area ──────────────────────────────────────────────── */}
      <div style={styles.chartArea}>
        {isLoading && <ChartSkeleton />}

        {!isLoading && error && (
          <div style={styles.errorOverlay}>
            <span style={styles.errorIcon}>⚠</span>
            <span style={styles.errorText}>No data available</span>
            <span style={styles.errorSub}>{symbol} / {interval}</span>
          </div>
        )}

        <CandleChart
          candles={candles}
          registerUpdateCallback={registerUpdateCallback}
          indicators={activeIndicators}
          rightOffset={config.chartRightOffset ?? 5}
        />
      </div>
    </div>
  )
}
