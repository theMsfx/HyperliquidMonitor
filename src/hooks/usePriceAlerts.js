import { useCallback, useEffect, useRef } from 'react'
import { useLocalStorage } from './useLocalStorage'

// Notification API is missing on some browsers (e.g. iOS Safari)
const notifSupported = () => typeof Notification !== 'undefined'

function notify(title, body) {
  if (!notifSupported()) return
  try {
    if (Notification.permission === 'granted') {
      new Notification(title, { body })
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(perm => {
        if (perm === 'granted') new Notification(title, { body })
      })
    }
  } catch { /* some mobile browsers throw on construct */ }
}

let _nextId = Date.now()
function nextId() { return String(++_nextId) }

/**
 * Price alerts stored in localStorage.
 * Each alert: { id, symbol, price, direction: 'above'|'below', label, triggered }
 *
 * Returns { alerts, addAlert, removeAlert, clearTriggered, getAlertsForSymbol }
 * and internally watches live prices via the passed getPrice fn.
 */
export function usePriceAlerts(getPrice, version) {
  const [alerts, setAlerts] = useLocalStorage('hl-monitor-alerts', [])
  // Track which alert IDs have already fired in this session to avoid re-firing
  const firedRef = useRef(new Set())

  // Watch prices and trigger notifications
  useEffect(() => {
    const active = alerts.filter(a => !a.triggered)
    if (!active.length) return

    active.forEach(alert => {
      const priceStr = getPrice(alert.symbol)
      if (priceStr == null) return
      const price = parseFloat(priceStr)

      const crossed =
        (alert.direction === 'above' && price >= alert.price) ||
        (alert.direction === 'below' && price <= alert.price)

      if (!crossed || firedRef.current.has(alert.id)) return

      firedRef.current.add(alert.id)

      // Mark triggered in storage
      setAlerts(prev =>
        prev.map(a => a.id === alert.id ? { ...a, triggered: true } : a)
      )

      // Browser notification
      const title = `Price Alert — ${alert.symbol.split(':').pop()}`
      const body  = `${alert.symbol.split(':').pop()} is ${alert.direction} ${alert.price.toLocaleString()} (now: ${price.toLocaleString()})`

      notify(title, body)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])   // run every time prices tick

  /** Returns { ok: true } or { ok: false, reason } */
  const addAlert = useCallback((symbol, price, direction) => {
    const level = Number(price)
    if (!Number.isFinite(level) || level <= 0) {
      return { ok: false, reason: 'Enter a valid price' }
    }
    if (direction !== 'above' && direction !== 'below') {
      return { ok: false, reason: 'Invalid direction' }
    }
    // Reject alerts already satisfied by the current price (would fire instantly)
    const current = parseFloat(getPrice(symbol))
    if (Number.isFinite(current) &&
        ((direction === 'above' && current >= level) ||
         (direction === 'below' && current <= level))) {
      return { ok: false, reason: `Price already ${direction} ${level}` }
    }

    const alert = {
      id:        nextId(),
      symbol,
      price:     level,
      direction,
      triggered: false,
      createdAt: Date.now(),
    }
    setAlerts(prev => [...prev, alert])
    // Request permission proactively
    if (notifSupported() && Notification.permission === 'default') {
      Notification.requestPermission()
    }
    return { ok: true }
  }, [setAlerts, getPrice])

  const removeAlert = useCallback((id) => {
    setAlerts(prev => prev.filter(a => a.id !== id))
    firedRef.current.delete(id)
  }, [setAlerts])

  const clearTriggered = useCallback(() => {
    setAlerts(prev => prev.filter(a => !a.triggered))
  }, [setAlerts])

  const getAlertsForSymbol = useCallback((symbol) => {
    return alerts.filter(a => a.symbol === symbol)
  }, [alerts])

  return { alerts, addAlert, removeAlert, clearTriggered, getAlertsForSymbol }
}
