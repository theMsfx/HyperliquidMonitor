import { useEffect, useRef } from 'react'
import { createChart, CrosshairMode } from 'lightweight-charts'

const CHART_OPTIONS = {
  layout: {
    background: { color: '#141417' },
    textColor:  '#8e8ea0',
  },
  grid: {
    vertLines: { color: '#1c1c21' },
    horzLines: { color: '#1c1c21' },
  },
  crosshair: {
    mode: CrosshairMode.Normal,
    vertLine: { color: '#5a5a6e', labelBackgroundColor: '#26262d' },
    horzLine: { color: '#5a5a6e', labelBackgroundColor: '#26262d' },
  },
  rightPriceScale: {
    borderColor: '#2e2e38',
  },
  timeScale: {
    borderColor: '#2e2e38',
    timeVisible: true,
    secondsVisible: false,
  },
  handleScroll: true,
  handleScale: true,
}

const CANDLE_SERIES_OPTIONS = {
  upColor:          '#26a69a',
  downColor:        '#ef5350',
  borderUpColor:    '#26a69a',
  borderDownColor:  '#ef5350',
  wickUpColor:      '#26a69a',
  wickDownColor:    '#ef5350',
}

/**
 * Imperative lightweight-charts wrapper.
 * - Chart is created once on mount.
 * - When `candles` prop changes, calls series.setData().
 * - Live WS updates go through the registerUpdateCallback pattern (no React re-render).
 */
export default function CandleChart({ candles, registerUpdateCallback }) {
  const containerRef = useRef(null)
  const chartRef = useRef(null)
  const seriesRef = useRef(null)

  // Create chart once on mount
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      ...CHART_OPTIONS,
      width:  container.clientWidth,
      height: container.clientHeight,
    })

    const series = chart.addCandlestickSeries(CANDLE_SERIES_OPTIONS)
    chartRef.current = chart
    seriesRef.current = series

    // Responsive resize
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      chart.applyOptions({ width, height })
    })
    ro.observe(container)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, []) // intentionally empty — chart created once

  // Register the imperative update callback for live WS ticks
  useEffect(() => {
    if (!registerUpdateCallback) return
    registerUpdateCallback((candle) => {
      seriesRef.current?.update(candle)
    })
  }, [registerUpdateCallback])

  // When candle data changes (symbol or interval change), replace all data
  useEffect(() => {
    if (!seriesRef.current || !candles?.length) return
    seriesRef.current.setData(candles)
    chartRef.current?.timeScale().fitContent()
  }, [candles])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', minHeight: 0 }}
    />
  )
}
