import { useEffect, useState } from 'react'
import { fetchCandles } from '../../api/hyperliquid'
import { adaptCandles } from '../../utils/candleAdapter'

/* 60 days of daily candles */
const HISTORY_MS = 60 * 24 * 60 * 60 * 1000
/* Cap at 6 symbols — beyond that the heatmap becomes unreadable in 340px */
const MAX_SYMBOLS = 6

function displayName(id) {
  return id?.split(':').pop() ?? id
}

function pearson(a, b) {
  const n = Math.min(a.length, b.length)
  if (n < 2) return NaN
  const sliceA = a.slice(0, n)
  const sliceB = b.slice(0, n)
  const meanA = sliceA.reduce((s, v) => s + v, 0) / n
  const meanB = sliceB.reduce((s, v) => s + v, 0) / n
  let num = 0, denA = 0, denB = 0
  for (let i = 0; i < n; i++) {
    const da = sliceA[i] - meanA
    const db = sliceB[i] - meanB
    num  += da * db
    denA += da * da
    denB += db * db
  }
  return (denA && denB) ? num / Math.sqrt(denA * denB) : NaN
}

function dailyReturns(closes) {
  const r = []
  for (let i = 1; i < closes.length; i++) {
    r.push(Math.log(closes[i] / closes[i - 1]))
  }
  return r
}

function corrColor(v) {
  if (isNaN(v)) return '#26262d'
  if (v >= 0) {
    const t = v
    const r = Math.round(38  * (1 - t) + 0   * t)
    const g = Math.round(166 * (1 - t) + 220 * t)
    const b = Math.round(154 * (1 - t) + 60  * t)
    return `rgba(${r},${g},${b},${0.12 + 0.55 * t})`
  } else {
    const t = -v
    const r = Math.round(38  * (1 - t) + 239 * t)
    const g = Math.round(166 * (1 - t) + 83  * t)
    const bv = Math.round(154 * (1 - t) + 80  * t)
    return `rgba(${r},${g},${bv},${0.12 + 0.55 * t})`
  }
}

const styles = {
  outer: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflowY: 'auto',
    padding: '10px',
    gap: '12px',
  },
  title: {
    fontSize: '11px',
    color: '#8e8ea0',
    fontWeight: 600,
    textAlign: 'center',
  },
  gridWrapper: {
    overflowX: 'auto',
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    justifyContent: 'center',
  },
  legendBar: {
    height: '7px',
    width: '100px',
    borderRadius: '4px',
    background: 'linear-gradient(to right, rgba(239,83,80,0.7), rgba(38,166,154,0.12), rgba(0,220,60,0.7))',
  },
  legendLabel: { fontSize: '10px', color: '#5a5a6e' },
  note: {
    fontSize: '10px',
    color: '#5a5a6e',
    textAlign: 'center',
    lineHeight: 1.5,
  },
}

export default function CorrelationMatrix({ panels }) {
  // Cap symbols for readability in the sidebar
  const activePanels = panels.slice(0, MAX_SYMBOLS)
  const symbols      = activePanels.map(p => p.symbol)
  const n            = symbols.length

  // Dynamic cell size based on symbol count
  const cellSize   = n <= 4 ? 48 : n <= 5 ? 42 : 36
  const labelWidth = n <= 4 ? 44 : 36
  const fontSize   = n <= 4 ? 11 : 10

  const [matrix,    setMatrix]    = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState(null)

  useEffect(() => {
    if (!symbols.length) return
    setIsLoading(true)
    setError(null)
    setMatrix(null)

    const end   = Date.now()
    const start = end - HISTORY_MS

    Promise.all(
      symbols.map(sym =>
        fetchCandles(sym, '1d', start, end)
          .then(raw => Array.isArray(raw) ? adaptCandles(raw) : [])
          .catch(() => [])
      )
    ).then(candleArrays => {
      const returns = candleArrays.map(c => dailyReturns(c.map(x => x.close)))
      const mat = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) =>
          i === j ? 1 : pearson(returns[i], returns[j])
        )
      )
      setMatrix(mat)
    })
    .catch(err => setError(err.message))
    .finally(() => setIsLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(',')])

  const labels = symbols.map(displayName)

  if (isLoading) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5a5a6e', fontSize: '12px' }}>
      Computing correlations…
    </div>
  )
  if (error) return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef5350', fontSize: '12px' }}>
      {error}
    </div>
  )

  return (
    <div style={styles.outer}>
      <div style={styles.title}>
        60-Day Return Correlation
        {panels.length > MAX_SYMBOLS && (
          <span style={{ color: '#5a5a6e', fontWeight: 400 }}> (first {MAX_SYMBOLS} symbols)</span>
        )}
      </div>

      {matrix && (
        <div style={styles.gridWrapper}>
          <table style={{ borderCollapse: 'separate', borderSpacing: '3px', margin: '0 auto' }}>
            <thead>
              <tr>
                <th style={{ width: labelWidth }} />
                {labels.map(l => (
                  <th key={l} style={{ width: cellSize, fontSize, fontWeight: 700, color: '#8e8ea0', textAlign: 'center', paddingBottom: '2px' }}>
                    {l}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, i) => (
                <tr key={i}>
                  <td style={{ fontSize, fontWeight: 700, color: '#8e8ea0', textAlign: 'right', paddingRight: '4px', whiteSpace: 'nowrap' }}>
                    {labels[i]}
                  </td>
                  {row.map((val, j) => (
                    <td
                      key={j}
                      title={isNaN(val) ? 'No data' : `${(val * 100).toFixed(1)}%`}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        background: corrColor(val),
                        borderRadius: '4px',
                        textAlign: 'center',
                        verticalAlign: 'middle',
                        fontSize: fontSize - 1,
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 600,
                        color: i === j ? '#5a5a6e' : isNaN(val) ? '#5a5a6e' : '#e8e8ed',
                      }}
                    >
                      {isNaN(val) ? '—' : val.toFixed(2)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div style={styles.legend}>
        <span style={styles.legendLabel}>−1</span>
        <div style={styles.legendBar} />
        <span style={styles.legendLabel}>+1</span>
      </div>

      <div style={styles.note}>
        60-day daily log-returns · diagonal = 1.00
      </div>
    </div>
  )
}
