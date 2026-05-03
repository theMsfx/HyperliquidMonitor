import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import wsManager from '../api/websocket'

export const PriceContext = createContext(null)

/**
 * Provides live mid-prices for all Hyperliquid perps via the allMids WS channel.
 * Prices are stored in a ref to avoid re-renders on every tick.
 * Components subscribe to specific symbols via useLivePrice(symbol).
 */
export function PriceProvider({ children }) {
  // Mutable price map — does NOT trigger re-renders
  const pricesRef = useRef({})
  // Version counter — triggers re-renders at most every 500ms
  const [version, setVersion] = useState(0)
  const debounceTimer = useRef(null)

  const handleAllMids = useCallback((data) => {
    if (!data) return
    // data is { [coin]: "price_string" }
    Object.assign(pricesRef.current, data)

    // Log HIP-3 symbols in allMids (once on first data)
    if (!window.__hip3Logged) {
      const hip3Symbols = Object.keys(data).filter(s => s.includes(':'))
      if (hip3Symbols.length > 0) {
        console.log('✓ HIP-3 symbols in WebSocket allMids:', hip3Symbols)
        window.__hip3Logged = true
      }
    }

    // Debounce state update to max 2 renders/sec
    if (!debounceTimer.current) {
      debounceTimer.current = setTimeout(() => {
        debounceTimer.current = null
        setVersion(v => v + 1)
      }, 500)
    }
  }, [])

  useEffect(() => {
    const unsub = wsManager.subscribe({ type: 'allMids' }, handleAllMids)
    return () => {
      unsub()
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
    }
  }, [handleAllMids])

  const getPrice = useCallback((symbol) => {
    return pricesRef.current[symbol] ?? null
  }, [])

  return (
    <PriceContext.Provider value={{ getPrice, version }}>
      {children}
    </PriceContext.Provider>
  )
}

/** Returns the live mid-price string for a symbol, or null if not yet received. */
export function useLivePrice(symbol) {
  const ctx = useContext(PriceContext)
  if (!ctx) throw new Error('useLivePrice must be used inside PriceProvider')
  // Re-render on version change so the component reads the latest price
  // eslint-disable-next-line no-unused-vars
  const { getPrice, version } = ctx
  return getPrice(symbol)
}
