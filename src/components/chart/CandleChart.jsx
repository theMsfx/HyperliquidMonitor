import { useEffect, useRef } from 'react'
import { createChart, CrosshairMode } from 'lightweight-charts'
import { toOhlc, toVolume } from '../../utils/candleAdapter'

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
  upColor:         '#26a69a',
  downColor:       '#ef5350',
  borderUpColor:   '#26a69a',
  borderDownColor: '#ef5350',
  wickUpColor:     '#26a69a',
  wickDownColor:   '#ef5350',
}

const VOLUME_SERIES_OPTIONS = {
  priceFormat:   { type: 'volume' },
  priceScaleId:  'volume',
}

const VOLUME_SCALE_OPTIONS = {
  scaleMargins: { top: 0.82, bottom: 0 },
  visible: false,
}

/**
 * Imperative lightweight-charts wrapper with candlestick + volume histogram.
 * - Chart is created once on mount.
 * - candles change → series.setData() (no chart recreation).
 * - Live WS ticks → registerUpdateCallback (zero React re-renders).
 */
export default function CandleChart({ candles, registerUpdateCallback }) {
  const containerRef = useRef(null)
  const chartRef     = useRef(null)
  const candleRef    = useRef(null)  // candlestick series
  const volumeRef    = useRef(null)  // volume histogram series

  // ── Create chart once on mount ──────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      ...CHART_OPTIONS,
      width:  container.clientWidth,
      height: container.clientHeight,
    })

    const candleSeries = chart.addCandlestickSeries(CANDLE_SERIES_OPTIONS)

    const volumeSeries = chart.addHistogramSeries(VOLUME_SERIES_OPTIONS)
    chart.priceScale('volume').applyOptions(VOLUME_SCALE_OPTIONS)

    chartRef.current  = chart
    candleRef.current = candleSeries
    volumeRef.current = volumeSeries

    // Responsive resize
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      chart.applyOptions({ width, height })
    })
    ro.observe(container)

    return () => {
      ro.disconnect()
      chart.remove()
      chartRef.current  = null
      candleRef.current = null
      volumeRef.current = null
    }
  }, []) // intentionally empty — chart created once

  // ── Register imperative update callback for WS live ticks ───────────
  useEffect(() => {
    if (!registerUpdateCallback) return
    registerUpdateCallback((candle) => {
      candleRef.current?.update(toOhlc(candle))
      volumeRef.current?.update(toVolume(candle))
    })
  }, [registerUpdateCallback])

  // ── Reload all data when symbol/interval changes ─────────────────────
  useEffect(() => {
    if (!candleRef.current || !candles?.length) return
    candleRef.current.setData(candles.map(toOhlc))
    volumeRef.current?.setData(candles.map(toVolume))
    chartRef.current?.timeScale().fitContent()
  }, [candles])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', minHeight: 0 }}
    />
  )
}
