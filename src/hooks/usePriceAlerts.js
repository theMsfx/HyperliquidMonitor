import { useCallback, useEffect, useRef } from 'react'
import { useLocalStorage } from './useLocalStorage'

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

      if (Notification.permission === 'granted') {
        new Notification(title, { body, icon: '' })
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(perm => {
          if (perm === 'granted') new Notification(title, { body })
        })
      }
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [version])   // run every time prices tick

  const addAlert = useCallback((symbol, price, direction) => {
    const alert = {
      id:        nextId(),
      symbol,
      price:     parseFloat(price),
      direction,
      triggered: false,
      createdAt: Date.now(),
    }
    setAlerts(prev => [...prev, alert])
    // Request permission proactively
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [setAlerts])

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
