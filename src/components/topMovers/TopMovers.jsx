import { useMemo, useContext } from 'react'
import { useMarket } from '../../context/MarketContext'
import { PriceContext } from '../../context/PriceContext'
import { formatPrice, formatPct } from '../../utils/formatters'

const TOP_N = 5

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0',
    padding: '0',
    overflowY: 'auto',
    flex: 1,
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
  },
  sectionHeader: {
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    padding: '8px 10px 4px',
    borderBottom: '1px solid #2e2e38',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0,
  },
  dot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    flexShrink: 0,
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '5px 10px',
    fontSize: '12px',
    borderBottom: '1px solid rgba(46,46,56,0.5)',
    gap: '8px',
  },
  rowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    minWidth: 0,
  },
  rank: {
    fontSize: '10px',
    color: '#5a5a6e',
    width: '14px',
    textAlign: 'right',
    flexShrink: 0,
  },
  symbol: {
    fontWeight: 600,
    color: '#e8e8ed',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  rowRight: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '1px',
    flexShrink: 0,
  },
  price: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: '#8e8ea0',
  },
  change: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    fontWeight: 600,
  },
}

function displayName(name) {
  return name.split(':').pop()
}

function MoverRow({ coin, change24h, livePrice, rank, positive }) {
  return (
    <div style={styles.row}>
      <div style={styles.rowLeft}>
        <span style={styles.rank}>#{rank}</span>
        <span style={styles.symbol}>{displayName(coin)}</span>
      </div>
      <div style={styles.rowRight}>
        <span style={styles.price}>{livePrice != null ? formatPrice(livePrice) : '—'}</span>
        <span style={{ ...styles.change, color: positive ? '#26a69a' : '#ef5350' }}>
          {formatPct(change24h)}
        </span>
      </div>
    </div>
  )
}

export default function TopMovers() {
  const { coinList, marketData } = useMarket()
  const priceCtx = useContext(PriceContext)

  const ranked = useMemo(() => {
    return coinList
      .map(coin => {
        const ctx = marketData[coin.name] ?? {}
        const livePrice = priceCtx?.getPrice(coin.name)
        const price = livePrice != null ? parseFloat(livePrice) : ctx.markPx ?? 0
        const prevDay = ctx.prevDayPx ?? 0
        const change24h = prevDay ? ((price - prevDay) / prevDay) * 100 : 0
        return { coin: coin.name, change24h, price, livePrice: price }
      })
      .filter(r => r.price > 0)
      .sort((a, b) => b.change24h - a.change24h)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinList, marketData, priceCtx?.version])

  const gainers = ranked.slice(0, TOP_N)
  const losers  = ranked.slice(-TOP_N).reverse()

  if (coinList.length === 0) {
    return (
      <div style={{ padding: '20px', color: '#5a5a6e', fontSize: '12px', textAlign: 'center' }}>
        Loading market data…
      </div>
    )
  }

  return (
    <div style={styles.wrapper}>
      {/* Gainers */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={{ ...styles.dot, background: '#26a69a' }} />
          <span style={{ color: '#26a69a' }}>Top Gainers</span>
        </div>
        {gainers.map((r, i) => (
          <MoverRow
            key={r.coin}
            rank={i + 1}
            coin={r.coin}
            change24h={r.change24h}
            livePrice={r.livePrice}
            positive
          />
        ))}
      </div>

      <div style={{ height: '6px', background: '#0d0d0f', flexShrink: 0 }} />

      {/* Losers */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <span style={{ ...styles.dot, background: '#ef5350' }} />
          <span style={{ color: '#ef5350' }}>Top Losers</span>
        </div>
        {losers.map((r, i) => (
          <MoverRow
            key={r.coin}
            rank={i + 1}
            coin={r.coin}
            change24h={r.change24h}
            livePrice={r.livePrice}
            positive={false}
          />
        ))}
      </div>
    </div>
  )
}
