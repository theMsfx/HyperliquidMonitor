/**
 * Technical indicator computation utilities.
 * All functions expect candles as adapted objects: { time, open, high, low, close, ... }
 * All functions return lightweight-charts line series format: [{ time, value }]
 */

/** Simple Moving Average */
export function computeSMA(candles, period) {
  if (!candles?.length || period < 1) return []
  const result = []
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0
    for (let j = i - period + 1; j <= i; j++) sum += candles[j].close
    result.push({ time: candles[i].time, value: sum / period })
  }
  return result
}

/** Exponential Moving Average — seeded with SMA of first `period` candles */
export function computeEMA(candles, period) {
  if (!candles?.length || candles.length < period) return []
  const k = 2 / (period + 1)
  const result = []

  // Seed: SMA of first `period` values
  let ema = 0
  for (let i = 0; i < period; i++) ema += candles[i].close
  ema /= period
  result.push({ time: candles[period - 1].time, value: ema })

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k)
    result.push({ time: candles[i].time, value: ema })
  }
  return result
}

/** Dispatcher — routes to EMA or SMA based on type string */
export function computeMA(candles, type, period) {
  return type === 'EMA'
    ? computeEMA(candles, period)
    : computeSMA(candles, period)
}
