import { useEffect, useState } from 'react'
import { fetchCandles } from '../../api/hyperliquid'
import { adaptCandles } from '../../utils/candleAdapter'

/* 60 days of daily candles */
const HISTORY_MS = 60 * 24 * 60 * 60 * 1000

function displayName(id) {
  return id?.split(':').pop() ?? id
}

/** Pearson correlation coefficient between two equal-length arrays */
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

/** Returns daily log-returns from an array of close prices */
function dailyReturns(closes) {
  const result = []
  for (let i = 1; i < closes.length; i++) {
    result.push(Math.log(closes[i] / closes[i - 1]))
  }
  return result
}

/** Colour for correlation value: red (−1) → white (0) → green (+1) */
function corrColor(v) {
  if (isNaN(v)) return '#26262d'
  if (v >= 0) {
    const t = v           // 0 → 1
    const r = Math.round(38  + (0  - 38)  * t)
    const g = Math.round(166 + (220 - 166) * t)
    const b = Math.round(154 + (60  - 154) * t)
    return `rgba(${r},${g},${b},${0.15 + 0.55 * t})`
  } else {
    const t = -v          // 0 → 1
    const r = Math.round(239 * t + 38  * (1 - t))
    const g = Math.round(83  * t + 166 * (1 - t))
    const bv = Math.round(80  * t + 154 * (1 - t))
    return `rgba(${r},${g},${bv},${0.15 + 0.55 * t})`
  }
}

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    padding: '10px',
    gap: '10px',
    overflowY: 'auto',
  },
  grid: {
    display: 'grid',
    gap: '3px',
  },
  cell: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '4px',
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    height: '44px',
  },
  labelCell: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '11px',
    fontWeight: 700,
    color: '#8e8ea0',
    height: '44px',
    letterSpacing: '0.02em',
  },
  note: {
    fontSize: '10px',
    color: '#5a5a6e',
    textAlign: 'center',
    lineHeight: 1.5,
  },
  legend: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  legendBar: {
    height: '8px',
    width: '120px',
    borderRadius: '4px',
    background: 'linear-gradient(to right, rgba(239,83,80,0.7), rgba(38,166,154,0.12), rgba(0,220,60,0.7))',
  },
  legendLabel: {
    fontSize: '10px',
    color: '#5a5a6e',
  },
}

export default function CorrelationMatrix({ panels }) {
  const symbols = panels.map(p => p.symbol)
  const n       = symbols.length

  const [matrix,    setMatrix]    = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState(null)

  useEffect(() => {
    if (!symbols.length) return
    setIsLoading(true)
    setError(null)
    setMatrix(null)

    const endTime   = Date.now()
    const startTime = endTime - HISTORY_MS

    Promise.all(
      symbols.map(sym =>
        fetchCandles(sym, '1d', startTime, endTime)
          .then(raw => Array.isArray(raw) ? adaptCandles(raw) : [])
          .catch(() => [])
      )
    ).then(candleArrays => {
      const returns = candleArrays.map(candles => {
        const closes = candles.map(c => c.close)
        return dailyReturns(closes)
      })

      // Build n×n matrix
      const mat = Array.from({ length: n }, (_, i) =>
        Array.from({ length: n }, (_, j) => {
          if (i === j) return 1
          return pearson(returns[i], returns[j])
        })
      )
      setMatrix(mat)
    })
    .catch(err => setError(err.message))
    .finally(() => setIsLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols.join(',')])

  if (isLoading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#5a5a6e', fontSize: '12px' }}>
      Computing correlations…
    </div>
  )
  if (error) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#ef5350', fontSize: '12px' }}>
      {error}
    </div>
  )

  const labels = symbols.map(displayName)

  return (
    <div style={styles.wrapper}>
      <div style={{ fontSize: '11px', color: '#8e8ea0', textAlign: 'center', fontWeight: 600 }}>
        60-Day Return Correlation
      </div>

      {matrix && (
        <div style={{
          ...styles.grid,
          gridTemplateColumns: `40px ${Array(n).fill('1fr').join(' ')}`,
        }}>
          {/* Top-left empty corner */}
          <div />
          {/* Column headers */}
          {labels.map(l => (
            <div key={l} style={styles.labelCell}>{l}</div>
          ))}

          {/* Rows */}
          {matrix.map((row, i) => (
            <>
              {/* Row label */}
              <div key={`lbl-${i}`} style={styles.labelCell}>{labels[i]}</div>
              {/* Cells */}
              {row.map((val, j) => (
                <div
                  key={`${i}-${j}`}
                  style={{
                    ...styles.cell,
                    background: corrColor(val),
                    color: i === j ? '#5a5a6e' : isNaN(val) ? '#5a5a6e' : '#e8e8ed',
                  }}
                  title={isNaN(val) ? 'No data' : `${(val * 100).toFixed(1)}%`}
                >
                  {isNaN(val) ? '—' : val.toFixed(2)}
                </div>
              ))}
            </>
          ))}
        </div>
      )}

      {/* Legend */}
      <div style={styles.legend}>
        <span style={styles.legendLabel}>−1.0</span>
        <div style={styles.legendBar} />
        <span style={styles.legendLabel}>+1.0</span>
      </div>

      <div style={styles.note}>
        Based on daily log-returns of the 4 displayed symbols.<br />
        Diagonal = 1.0 (self-correlation).
      </div>
    </div>
  )
}
