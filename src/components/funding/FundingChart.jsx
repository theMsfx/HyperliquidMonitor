import { useEffect, useRef, useState } from 'react'
import { createChart, LineStyle } from 'lightweight-charts'
import { fetchFundingHistory } from '../../api/hyperliquid'

/* 30 days of history */
const HISTORY_MS = 30 * 24 * 60 * 60 * 1000

const CHART_OPTIONS = {
  layout: {
    background: { color: '#141417' },
    textColor:  '#8e8ea0',
  },
  grid: {
    vertLines: { color: '#1c1c21' },
    horzLines: { color: '#1c1c21' },
  },
  rightPriceScale: {
    borderColor: '#2e2e38',
  },
  timeScale: {
    borderColor: '#2e2e38',
    timeVisible: true,
    secondsVisible: false,
  },
}

const LINE_OPTIONS = {
  color:     '#3b82f6',
  lineWidth: 1,
  lineStyle: LineStyle.Solid,
  priceFormat: {
    type:      'custom',
    formatter: v => `${(v * 100).toFixed(4)}%`,
    minMove:   0.000001,
  },
}

/* Zero baseline */
const ZERO_OPTIONS = {
  color:     '#2e2e38',
  lineWidth: 1,
  lineStyle: LineStyle.Dashed,
}

function displayName(id) {
  return id?.split(':').pop() ?? id
}

export default function FundingChart({ panels }) {
  const containerRef = useRef(null)
  const chartRef     = useRef(null)
  const seriesRefs   = useRef([])   // one line series per symbol
  const zeroRef      = useRef(null)

  const [selectedIdx, setSelectedIdx] = useState(0)
  const [isLoading,   setIsLoading]   = useState(false)
  const [error,       setError]       = useState(null)

  const symbol = panels?.[selectedIdx]?.symbol

  // Create chart once
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const chart = createChart(el, {
      ...CHART_OPTIONS,
      width:  el.clientWidth,
      height: el.clientHeight,
    })
    chartRef.current = chart

    // Zero baseline
    zeroRef.current = chart.addLineSeries({ ...ZERO_OPTIONS, lastValueVisible: false, priceLineVisible: false })
    zeroRef.current.setData([])

    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect
      chart.applyOptions({ width, height })
    })
    ro.observe(el)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current  = null
      seriesRefs.current = []
      zeroRef.current   = null
    }
  }, [])

  // Fetch data when selected symbol changes
  useEffect(() => {
    if (!symbol || !chartRef.current) return

    // Remove previous series
    seriesRefs.current.forEach(s => {
      try { chartRef.current?.removeSeries(s) } catch {}
    })
    seriesRefs.current = []

    setIsLoading(true)
    setError(null)

    const endTime   = Date.now()
    const startTime = endTime - HISTORY_MS

    fetchFundingHistory(symbol, startTime, endTime)
      .then(records => {
        if (!Array.isArray(records) || records.length === 0) {
          setError(`No funding history for ${displayName(symbol)}`)
          return
        }
        const data = records
          .map(r => ({ time: Math.floor(r.time / 1000), value: parseFloat(r.fundingRate) }))
          .sort((a, b) => a.time - b.time)

        if (!chartRef.current) return

        const series = chartRef.current.addLineSeries(LINE_OPTIONS)
        series.setData(data)
        seriesRefs.current = [series]

        // Update zero line span
        if (zeroRef.current && data.length) {
          zeroRef.current.setData([
            { time: data[0].time,            value: 0 },
            { time: data[data.length - 1].time, value: 0 },
          ])
        }

        chartRef.current.timeScale().fitContent()
      })
      .catch(err => setError(err.message))
      .finally(() => setIsLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
      {/* Symbol tabs */}
      <div style={{
        display: 'flex',
        gap: '2px',
        padding: '6px 8px',
        borderBottom: '1px solid #2e2e38',
        flexShrink: 0,
      }}>
        {panels.map((p, i) => (
          <button
            key={i}
            onClick={() => setSelectedIdx(i)}
            style={{
              padding: '3px 8px',
              fontSize: '11px',
              fontWeight: 600,
              borderRadius: '3px',
              border: '1px solid transparent',
              cursor: 'pointer',
              background: selectedIdx === i ? '#26262d' : 'transparent',
              borderColor: selectedIdx === i ? '#2e2e38' : 'transparent',
              color: selectedIdx === i ? '#e8e8ed' : '#8e8ea0',
            }}
          >
            {displayName(p.symbol)}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', fontSize: '10px', color: '#5a5a6e', alignSelf: 'center' }}>
          30 days · 8h funding
        </span>
      </div>

      {/* Chart area */}
      <div style={{ flex: 1, minHeight: 0, position: 'relative' }}>
        {isLoading && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#5a5a6e', fontSize: '12px', background: '#141417', zIndex: 1,
          }}>
            Loading funding history…
          </div>
        )}
        {!isLoading && error && (
          <div style={{
            position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
            justifyContent: 'center', color: '#5a5a6e', fontSize: '12px', flexDirection: 'column', gap: '4px',
          }}>
            <span style={{ color: '#ef5350', fontSize: '12px' }}>⚠ No data</span>
            <span>{error}</span>
          </div>
        )}
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  )
}
