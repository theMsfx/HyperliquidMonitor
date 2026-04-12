import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { fetchMeta, fetchMarketData } from '../api/hyperliquid'

const MarketContext = createContext(null)

const POLL_INTERVAL_MS = 30_000

export function MarketProvider({ children }) {
  const [coinList, setCoinList] = useState([])        // [{name, szDecimals, maxLeverage}]
  const [marketData, setMarketData] = useState({})    // {coinId: {markPx, prevDayPx, funding, dayNtlVlm, openInterest}}
  const [isLoading, setIsLoading] = useState(true)
  const pollRef = useRef(null)

  async function loadMarketData() {
    try {
      const [metaRes, mktRes] = await Promise.all([fetchMeta(), fetchMarketData()])

      // Build coin list from meta
      const universe = metaRes?.universe ?? []
      setCoinList(universe)

      // zip universe names with assetCtx array
      const [, assetCtxs] = mktRes ?? [[], []]
      const dataMap = {}
      universe.forEach((coin, i) => {
        const ctx = assetCtxs?.[i] ?? {}
        dataMap[coin.name] = {
          markPx:       parseFloat(ctx.markPx       ?? 0),
          prevDayPx:    parseFloat(ctx.prevDayPx    ?? 0),
          funding:      parseFloat(ctx.funding      ?? 0),
          dayNtlVlm:    parseFloat(ctx.dayNtlVlm    ?? 0),
          openInterest: parseFloat(ctx.openInterest ?? 0),
        }
      })
      setMarketData(dataMap)
    } catch (err) {
      console.error('[MarketContext] Failed to load market data:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMarketData()
    pollRef.current = setInterval(loadMarketData, POLL_INTERVAL_MS)
    return () => clearInterval(pollRef.current)
  }, [])

  return (
    <MarketContext.Provider value={{ coinList, marketData, isLoading }}>
      {children}
    </MarketContext.Provider>
  )
}

export function useMarket() {
  const ctx = useContext(MarketContext)
  if (!ctx) throw new Error('useMarket must be used inside MarketProvider')
  return ctx
}
