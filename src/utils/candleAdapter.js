/**
 * Converts a Hyperliquid candle object to lightweight-charts format.
 *
 * Hyperliquid format:
 *   { t: <openTimeMs>, T: <closeTimeMs>, s: <symbol>, i: <interval>,
 *     o: "open", h: "high", l: "low", c: "close", v: "volume", n: <trades> }
 *
 * lightweight-charts expects:
 *   { time: <unix seconds>, open, high, low, close }
 */
export function adaptCandle(raw) {
  return {
    time:  Math.floor(raw.t / 1000),  // ms → seconds
    open:  parseFloat(raw.o),
    high:  parseFloat(raw.h),
    low:   parseFloat(raw.l),
    close: parseFloat(raw.c),
  }
}

/** Converts an array of raw Hyperliquid candles, sorted ascending by time. */
export function adaptCandles(rawArray) {
  return rawArray
    .map(adaptCandle)
    .sort((a, b) => a.time - b.time)
}
