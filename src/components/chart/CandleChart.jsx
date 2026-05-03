import { useEffect, useRef } from 'react'
import { createChart, CrosshairMode } from 'lightweight-charts'
import { toOhlc, toVolume } from '../../utils/candleAdapter'
import { computeMA } from '../../utils/indicators'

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
    borderColor:    '#2e2e38',
    timeVisible:    true,
    secondsVisible: false,
    rightOffset:    5,   // empty bars to the right of last candle
  },
  handleScroll: true,
  handleScale:  true,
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
  priceFormat:  { type: 'volume' },
  priceScaleId: 'volume',
}

const VOLUME_SCALE_OPTIONS = {
  scaleMargins: { top: 0.82, bottom: 0 },
  visible: false,
}

/**
 * Imperative lightweight-charts wrapper: candlestick + volume + optional MA overlays.
 *
 * Props:
 *   candles               — adapted candle array { time, open, high, low, close, volume, volColor }
 *   registerUpdateCallback — fn(cb) — called with live WS tick handler (zero re-renders)
 *   indicators            — array of active indicator configs { type, period, color, name }
 *   rightOffset           — override for timeScale.rightOffset (default 5)
 */
export default function CandleChart({ candles, registerUpdateCallback, indicators, rightOffset }) {
  const containerRef  = useRef(null)
  const chartRef      = useRef(null)
  const candleRef     = useRef(null)
  const volumeRef     = useRef(null)
  const localCandlesRef = useRef([])   // local copy for MA recomputation on live ticks
  const maSeriesMap   = useRef({})     // keyed by `${type}${period}` → { series, type, period, color }

  // ── Create chart once on mount ──────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      ...CHART_OPTIONS,
      timeScale: {
        ...CHART_OPTIONS.timeScale,
        rightOffset: rightOffset ?? 5,
      },
      width:  container.clientWidth,
      height: container.clientHeight,
    })

    const candleSeries = chart.addCandlestickSeries(CANDLE_SERIES_OPTIONS)
    const volumeSeries = chart.addHistogramSeries(VOLUME_SERIES_OPTIONS)
    chart.priceScale('volume').applyOptions(VOLUME_SCALE_OPTIONS)

    chartRef.current  = chart
    candleRef.current = candleSeries
    volumeRef.current = volumeSeries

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
      maSeriesMap.current = {}
    }
  }, []) // intentionally empty — chart created once

  // ── Sync MA line series when indicators prop changes ─────────────────
  useEffect(() => {
    const chart = chartRef.current
    if (!chart) return

    const currentKeys = new Set(Object.keys(maSeriesMap.current))
    const newKeys     = new Set((indicators ?? []).map(ind => `${ind.type}${ind.period}`))

    // Remove series no longer in indicators
    currentKeys.forEach(key => {
      if (!newKeys.has(key)) {
        try { chart.removeSeries(maSeriesMap.current[key].series) } catch {}
        delete maSeriesMap.current[key]
      }
    })

    // Add series for new indicators
    ;(indicators ?? []).forEach(ind => {
      const key = `${ind.type}${ind.period}`
      if (maSeriesMap.current[key]) return  // already exists

      const series = chart.addLineSeries({
        color:             ind.color,
        lineWidth:         1,
        priceLineVisible:  false,
        lastValueVisible:  false,
        crosshairMarkerVisible: false,
      })

      maSeriesMap.current[key] = { series, type: ind.type, period: ind.period, color: ind.color }

      // Populate with existing candle data if available
      if (localCandlesRef.current.length) {
        const maData = computeMA(localCandlesRef.current, ind.type, ind.period)
        if (maData.length) series.setData(maData)
      }
    })
  }, [indicators])

  // ── Register imperative update callback for live WS ticks ───────────
  useEffect(() => {
    if (!registerUpdateCallback) return
    registerUpdateCallback((candle) => {
      candleRef.current?.update(toOhlc(candle))
      volumeRef.current?.update(toVolume(candle))

      // Update last MA point for each active series
      const allCandles = localCandlesRef.current
      if (!allCandles.length) return

      // Apply live close price to last candle (for accurate MA)
      const liveClose = parseFloat(candle.c)
      const updated = allCandles.slice()
      updated[updated.length - 1] = { ...updated[updated.length - 1], close: liveClose }

      Object.values(maSeriesMap.current).forEach(({ series, type, period }) => {
        const maData = computeMA(updated, type, period)
        if (maData.length) series.update(maData[maData.length - 1])
      })
    })
  }, [registerUpdateCallback])

  // ── Reload all data when candles change (symbol / interval change) ──
  useEffect(() => {
    if (!candleRef.current || !candles?.length) return

    localCandlesRef.current = candles

    candleRef.current.setData(candles.map(toOhlc))
    volumeRef.current?.setData(candles.map(toVolume))
    chartRef.current?.timeScale().fitContent()

    // Recompute all MA series
    Object.values(maSeriesMap.current).forEach(({ series, type, period }) => {
      const maData = computeMA(candles, type, period)
      if (maData.length) series.setData(maData)
    })
  }, [candles])

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', height: '100%', minHeight: 0 }}
    />
  )
}
