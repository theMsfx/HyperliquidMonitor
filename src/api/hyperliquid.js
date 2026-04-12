const API_URL = 'https://api.hyperliquid.xyz/info'

async function post(body) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Hyperliquid API error: ${res.status}`)
  return res.json()
}

/** Returns { universe: [{name, szDecimals, maxLeverage}] } */
export const fetchMeta = () => post({ type: 'meta' })

/** Returns [universeArray, assetCtxArray] — zip by index for per-coin stats */
export const fetchMarketData = () => post({ type: 'metaAndAssetCtxs' })

/** Returns { [coin]: midPriceString } for all perps */
export const fetchAllMids = () => post({ type: 'allMids' })

/**
 * Returns up to 5000 candles for coin/interval between startTime and endTime (ms).
 * Typically fetch last 500 candles: startTime = Date.now() - 500 * intervalMs
 */
export const fetchCandles = (coin, interval, startTime, endTime) =>
  post({
    type: 'candleSnapshot',
    req: { coin, interval, startTime, endTime },
  })

/**
 * Returns historical funding rate records for a coin.
 * Each record: { coin, fundingRate, premium, time }
 * time is in ms. fundingRate is a decimal (e.g. 0.0001 = 0.01% per 8h).
 */
export const fetchFundingHistory = (coin, startTime, endTime) =>
  post({
    type: 'fundingHistory',
    req: { coin, startTime, endTime },
  })
