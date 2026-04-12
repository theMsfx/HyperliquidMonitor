import { useEffect, useRef, useState } from 'react'
import { fetchCandles } from '../api/hyperliquid'
import wsManager from '../api/websocket'
import { adaptCandle, adaptCandles } from '../utils/candleAdapter'
import { INTERVALS } from '../constants/intervals'

const CANDLE_COUNT = 500

function intervalMs(intervalValue) {
  return INTERVALS.find(i => i.value === intervalValue)?.ms ?? 900_000
}

/**
 * Fetches historical candles via REST and subscribes to live candle updates via WS.
 * Returns { candles, isLoading, error, updateCandle }
 * where updateCandle(rawCandle) should be called imperatively from CandleChart.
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
          candlesRef.current = adapted
          setCandles(adapted)
        }
      })
      .catch((err) => {
        if (cancelled) return
        console.error(`[useCandleData] REST error for ${symbol}/${interval}:`, err)
        setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    // WS subscription for live candle updates
    const sub = { type: 'candle', coin: symbol, interval }
    const handleCandle = (raw) => {
      const candle = adaptCandle(raw)
      // Notify CandleChart to imperatively update the series
      onUpdateRef.current?.(candle)

      // Also keep candlesRef in sync
      const arr = candlesRef.current
      if (arr.length > 0 && arr[arr.length - 1].time === candle.time) {
        arr[arr.length - 1] = candle
      } else {
        arr.push(candle)
      }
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
  function registerUpdateCallback(fn) {
    onUpdateRef.current = fn
  }

  return { candles, isLoading, error, registerUpdateCallback }
}
