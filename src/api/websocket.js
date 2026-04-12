const WS_URL = 'wss://api.hyperliquid.xyz/ws'
const PING_INTERVAL_MS = 30_000
const RECONNECT_BASE_MS = 1_000
const RECONNECT_MAX_MS = 30_000

/**
 * Singleton WebSocket manager for Hyperliquid.
 * Multiplexes all subscriptions over a single connection.
 * Usage:
 *   import wsManager from './websocket'
 *   const unsub = wsManager.subscribe({ type: 'allMids' }, callback)
 *   unsub()  // when done
 */
class HyperliquidWebSocket {
  constructor() {
    this._socket = null
    this._subscribers = new Map()   // key → Set<callback>
    this._refCounts = new Map()     // key → number
    this._pingTimer = null
    this._reconnectTimer = null
    this._reconnectDelay = RECONNECT_BASE_MS
    this._intentionalClose = false
    this._statusListeners = new Set()
    this.status = 'disconnected'   // 'connected' | 'connecting' | 'disconnected'
    this._connect()
  }

  _subKey(sub) {
    // Stable string key for a subscription config
    return JSON.stringify(sub)
  }

  _setStatus(s) {
    this.status = s
    this._statusListeners.forEach(fn => fn(s))
  }

  onStatus(fn) {
    this._statusListeners.add(fn)
    fn(this.status)
    return () => this._statusListeners.delete(fn)
  }

  _connect() {
    this._setStatus('connecting')
    this._socket = new WebSocket(WS_URL)

    this._socket.onopen = () => {
      this._reconnectDelay = RECONNECT_BASE_MS
      this._setStatus('connected')
      // Re-subscribe all active subscriptions
      this._subscribers.forEach((_, key) => {
        const sub = JSON.parse(key)
        this._send({ method: 'subscribe', subscription: sub })
      })
      this._startPing()
    }

    this._socket.onmessage = (event) => {
      let msg
      try { msg = JSON.parse(event.data) } catch { return }
      if (msg.channel === 'pong') return
      this._route(msg)
    }

    this._socket.onclose = () => {
      this._stopPing()
      this._setStatus('disconnected')
      if (!this._intentionalClose) this._scheduleReconnect()
    }

    this._socket.onerror = () => {
      this._socket?.close()
    }
  }

  _route(msg) {
    // msg.channel: 'allMids' | 'candle' | 'trades' | etc.
    // msg.data: the payload
    const { channel, data } = msg
    if (!channel) return

    this._subscribers.forEach((callbacks, key) => {
      const sub = JSON.parse(key)
      if (sub.type === channel) {
        // For typed channels like candle, match coin+interval
        if (channel === 'candle') {
          if (data?.s === sub.coin && data?.i === sub.interval) {
            callbacks.forEach(cb => cb(data))
          }
        } else {
          callbacks.forEach(cb => cb(data))
        }
      }
    })
  }

  _send(payload) {
    if (this._socket?.readyState === WebSocket.OPEN) {
      this._socket.send(JSON.stringify(payload))
    }
  }

  _startPing() {
    this._stopPing()
    this._pingTimer = setInterval(() => {
      this._send({ method: 'ping' })
    }, PING_INTERVAL_MS)
  }

  _stopPing() {
    if (this._pingTimer) { clearInterval(this._pingTimer); this._pingTimer = null }
  }

  _scheduleReconnect() {
    if (this._reconnectTimer) return
    this._reconnectTimer = setTimeout(() => {
      this._reconnectTimer = null
      this._reconnectDelay = Math.min(this._reconnectDelay * 2, RECONNECT_MAX_MS)
      this._connect()
    }, this._reconnectDelay)
  }

  /**
   * Subscribe to a Hyperliquid WS channel.
   * @param {object} sub — subscription config e.g. {type:'allMids'} or {type:'candle',coin:'BTC',interval:'15m'}
   * @param {function} callback — called with message data
   * @returns {function} unsubscribe function
   */
  subscribe(sub, callback) {
    const key = this._subKey(sub)

    if (!this._subscribers.has(key)) {
      this._subscribers.set(key, new Set())
      this._refCounts.set(key, 0)
    }

    this._subscribers.get(key).add(callback)
    const newCount = (this._refCounts.get(key) || 0) + 1
    this._refCounts.set(key, newCount)

    // Send subscribe frame only for the first subscriber
    if (newCount === 1) {
      this._send({ method: 'subscribe', subscription: sub })
    }

    return () => this._unsubscribe(sub, callback)
  }

  _unsubscribe(sub, callback) {
    const key = this._subKey(sub)
    const callbacks = this._subscribers.get(key)
    if (!callbacks) return

    callbacks.delete(callback)
    const newCount = (this._refCounts.get(key) || 1) - 1
    this._refCounts.set(key, newCount)

    if (newCount === 0) {
      this._subscribers.delete(key)
      this._refCounts.delete(key)
      this._send({ method: 'unsubscribe', subscription: sub })
    }
  }
}

// Export singleton instance
const wsManager = new HyperliquidWebSocket()
export default wsManager
