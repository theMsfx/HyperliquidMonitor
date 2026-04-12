import { useMemo, useState, useContext } from 'react'
import { useMarket } from '../../context/MarketContext'
import { PriceContext } from '../../context/PriceContext'
import MarketTableRow from './MarketTableRow'

const COLUMNS = [
  { key: 'name',        label: 'Symbol',  align: 'left'  },
  { key: 'price',       label: 'Price',   align: 'right' },
  { key: 'change24h',   label: '24h Δ%',  align: 'right' },
  { key: 'dayNtlVlm',   label: 'Volume',  align: 'right' },
  { key: 'funding',     label: 'Funding', align: 'right' },
  { key: 'openInterest',label: 'OI (USD)', align: 'right' },
]

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    width: '340px',
    flexShrink: 0,
    background: '#141417',
    border: '1px solid #2e2e38',
    borderRadius: '6px',
    overflow: 'hidden',
    fontSize: '12px',
  },
  title: {
    padding: '7px 10px',
    fontSize: '11px',
    fontWeight: 600,
    color: '#8e8ea0',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
  },
  scrollArea: {
    overflowY: 'auto',
    flex: 1,
    minHeight: 0,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '80px 80px 68px 58px 68px 64px',
  },
  headerRow: {
    display: 'contents',
  },
  headerCell: {
    padding: '5px 8px',
    fontSize: '10px',
    fontWeight: 600,
    color: '#5a5a6e',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    position: 'sticky',
    top: 0,
    background: '#141417',
    borderBottom: '1px solid #2e2e38',
    cursor: 'pointer',
    userSelect: 'none',
    whiteSpace: 'nowrap',
  },
  headerCellRight: {
    textAlign: 'right',
  },
  sortIndicator: {
    marginLeft: '3px',
    color: '#26a69a',
  },
}

export default function MarketTable() {
  const { coinList, marketData } = useMarket()
  const priceCtx = useContext(PriceContext)

  const [sortKey, setSortKey] = useState('dayNtlVlm')
  const [sortDir, setSortDir] = useState('desc')   // 'asc' | 'desc'

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const rows = useMemo(() => {
    return coinList.map(coin => {
      const ctx = marketData[coin.name] ?? {}
      const livePrice = priceCtx?.getPrice(coin.name)
      const price = livePrice != null ? parseFloat(livePrice) : ctx.markPx ?? 0
      const prevDay = ctx.prevDayPx ?? 0
      const change24h = prevDay ? ((price - prevDay) / prevDay) * 100 : 0
      const oiUsd = (ctx.openInterest ?? 0) * (ctx.markPx ?? 0)

      return {
        coin: coin.name,
        ctx,
        livePrice,
        price,
        change24h,
        funding: ctx.funding ?? 0,
        dayNtlVlm: ctx.dayNtlVlm ?? 0,
        openInterest: oiUsd,
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinList, marketData, priceCtx?.version])

  const sorted = useMemo(() => {
    const mult = sortDir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      if (sortKey === 'name') {
        return mult * a.coin.localeCompare(b.coin)
      }
      const av = a[sortKey] ?? 0
      const bv = b[sortKey] ?? 0
      return mult * (av - bv)
    })
  }, [rows, sortKey, sortDir])

  return (
    <div style={styles.wrapper}>
      <div style={styles.title}>Market Overview</div>
      <div style={styles.scrollArea}>
        <div style={styles.grid}>
          {/* Header */}
          <div style={styles.headerRow}>
            {COLUMNS.map(col => (
              <div
                key={col.key}
                style={{
                  ...styles.headerCell,
                  ...(col.align === 'right' ? styles.headerCellRight : {}),
                }}
                onClick={() => handleSort(col.key)}
              >
                {col.label}
                {sortKey === col.key && (
                  <span style={styles.sortIndicator}>
                    {sortDir === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Rows */}
          {sorted.map((row, idx) => (
            <MarketTableRow
              key={row.coin}
              coin={row.coin}
              ctx={row.ctx}
              livePrice={row.livePrice}
              isEven={idx % 2 === 0}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
