import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchCandles } from '../api/hyperliquid'
import wsManager from '../api/websocket'
import { adaptCandle, adaptCandles } from '../utils/candleAdapter'
import { INTERVALS } from '../constants/intervals'

const CANDLE_COUNT = 500
const MAX_CACHED = CANDLE_COUNT * 2

/** Replace last candle if same time, append if newer, ignore older. Mutates arr. */
function mergeCandle(arr, candle) {
  const last = arr[arr.length - 1]
  if (!last || candle.time > last.time) arr.push(candle)
  else if (candle.time === last.time) arr[arr.length - 1] = candle
}

function intervalMs(intervalValue) {
  return INTERVALS.find(i => i.value === intervalValue)?.ms ?? 900_000
}

/**
 * Fetches historical candles via REST and subscribes to live candle updates via WS.
 * Returns { candles, isLoading, error, registerUpdateCallback }
 * Live WS candles are buffered until REST history is applied, then merged.
 */
export function useCandleData(symbol, interval) {
  const [candles, setCandles] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  // Ref to latest candle array for imperative WS updates
  const candlesRef = useRef([])
  // Callback ref for CandleChart to register its series.update function
  const onUpdateRef = useRef(null)

  useEffect(() => {
    if (!symbol || !interval) return

    let cancelled = false
    let ready = false          // true once REST history is applied
    let pending = []           // WS candles received before REST resolved
    setIsLoading(true)
    setError(null)

    const endTime = Date.now()
    const startTime = endTime - CANDLE_COUNT * intervalMs(interval)

    fetchCandles(symbol, interval, startTime, endTime)
      .then((raw) => {
        if (cancelled) return
        if (!Array.isArray(raw) || raw.length === 0) {
          setError(`No candle data for ${symbol}`)
          setCandles([])
          candlesRef.current = []
        } else {
          const adapted = adaptCandles(raw)
          // Merge buffered live candles (same time → replace, newer → append)
          pending.forEach(c => mergeCandle(adapted, c))
          candlesRef.current = adapted.slice()
          setCandles(adapted)
        }
      })
      .catch((err) => {
        if (cancelled) return
        console.error(`[useCandleData] REST error for ${symbol}/${interval}:`, err)
        setError(err.message)
      })
      .finally(() => {
        if (cancelled) return
        ready = true
        pending = []
        setIsLoading(false)
      })

    // WS subscription for live candle updates
    const sub = { type: 'candle', coin: symbol, interval }
    const handleCandle = (raw) => {
      const candle = adaptCandle(raw)
      if (!ready) {
        pending.push(candle)
        return
      }
      const arr = candlesRef.current
      // Drop out-of-order ticks (series.update throws on older times)
      if (arr.length > 0 && candle.time < arr[arr.length - 1].time) return

      // Notify CandleChart to imperatively update the series
      onUpdateRef.current?.(candle)

      mergeCandle(arr, candle)
      if (arr.length > MAX_CACHED) arr.splice(0, arr.length - MAX_CACHED)
    }

    const unsub = wsManager.subscribe(sub, handleCandle)

    return () => {
      cancelled = true
      unsub()
    }
  }, [symbol, interval])

  /**
   * Register a callback that CandleChart calls to receive live imperative updates.
   * The callback receives a single adapted candle { time, open, high, low, close }.
   */
  const registerUpdateCallback = useCallback((fn) => {
    onUpdateRef.current = fn
  }, [])

  return { candles, isLoading, error, registerUpdateCallback }
}
