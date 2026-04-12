/**
 * Converts a Hyperliquid candle object to lightweight-charts format.
 *
 * Hyperliquid format:
 *   { t: <openTimeMs>, T: <closeTimeMs>, s: <symbol>, i: <interval>,
 *     o: "open", h: "high", l: "low", c: "close", v: "volume", n: <trades> }
 *
 * lightweight-charts candlestick expects:
 *   { time, open, high, low, close }
 *
 * Volume histogram expects:
 *   { time, value, color }
 */
export function adaptCandle(raw) {
  const open  = parseFloat(raw.o)
  const close = parseFloat(raw.c)
  return {
    time:   Math.floor(raw.t / 1000),  // ms → seconds
    open,
    high:   parseFloat(raw.h),
    low:    parseFloat(raw.l),
    close,
    volume: parseFloat(raw.v ?? 0),
    // Pre-compute volume bar colour based on candle direction
    volColor: close >= open ? 'rgba(38,166,154,0.5)' : 'rgba(239,83,80,0.5)',
  }
}

/** Converts an array of raw Hyperliquid candles, sorted ascending by time. */
export function adaptCandles(rawArray) {
  return rawArray
    .map(adaptCandle)
    .sort((a, b) => a.time - b.time)
}

/** Extract OHLC-only slice for the candlestick series (no extra fields). */
export function toOhlc({ time, open, high, low, close }) {
  return { time, open, high, low, close }
}

/** Extract volume histogram slice. */
export function toVolume({ time, volume, volColor }) {
  return { time, value: volume, color: volColor }
}
