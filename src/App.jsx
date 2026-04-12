import { useState, useEffect } from 'react'
import { MarketProvider, useMarket } from './context/MarketContext'
import { PriceProvider } from './context/PriceContext'
import ChartGrid from './components/chartGrid/ChartGrid'
import wsManager from './api/websocket'
import { DEFAULT_SYMBOLS, FALLBACK_SYMBOL } from './constants/defaultSymbols'
import { DEFAULT_INTERVAL } from './constants/intervals'

const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    background: '#0d0d0f',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
    height: '40px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    background: '#141417',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontWeight: 700,
    fontSize: '14px',
    letterSpacing: '0.04em',
    color: '#e8e8ed',
  },
  logoAccent: {
    color: '#26a69a',
  },
  statusDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    display: 'inline-block',
    marginRight: '5px',
  },
  statusLabel: {
    fontSize: '11px',
    color: '#5a5a6e',
    display: 'flex',
    alignItems: 'center',
  },
  main: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    padding: '6px',
    minHeight: 0,
    gap: '6px',
  },
}

const STATUS_COLORS = {
  connected:    '#26a69a',
  connecting:   '#f59e0b',
  disconnected: '#ef5350',
}

function WsStatus() {
  const [status, setStatus] = useState(wsManager.status)
  useEffect(() => wsManager.onStatus(setStatus), [])
  return (
    <div style={styles.statusLabel}>
      <span style={{ ...styles.statusDot, background: STATUS_COLORS[status] ?? '#5a5a6e' }} />
      {status}
    </div>
  )
}

function buildInitialPanels(coinList) {
  const known = new Set(coinList.map(c => c.name))
  return DEFAULT_SYMBOLS.map(sym => ({
    symbol:   known.size === 0 || known.has(sym.id) ? sym.id : FALLBACK_SYMBOL.id,
    interval: DEFAULT_INTERVAL,
  }))
}

function Dashboard() {
  const { coinList } = useMarket()
  const [panels, setPanels] = useState(() => buildInitialPanels([]))

  // Once coinList loads, validate default symbols and substitute fallbacks
  useEffect(() => {
    if (coinList.length === 0) return
    setPanels(prev => {
      const known = new Set(coinList.map(c => c.name))
      return prev.map(p => ({
        ...p,
        symbol: known.has(p.symbol) ? p.symbol : FALLBACK_SYMBOL.id,
      }))
    })
  }, [coinList])

  function handlePanelChange(idx, changes) {
    setPanels(prev => prev.map((p, i) => i === idx ? { ...p, ...changes } : p))
  }

  return (
    <div style={styles.main}>
      <ChartGrid panels={panels} onPanelChange={handlePanelChange} />
    </div>
  )
}

export default function App() {
  return (
    <MarketProvider>
      <PriceProvider>
        <div style={styles.app}>
          <header style={styles.header}>
            <div style={styles.logo}>
              <span style={styles.logoAccent}>◈</span>
              <span>Hyperliquid<span style={styles.logoAccent}>Monitor</span></span>
            </div>
            <WsStatus />
          </header>
          <Dashboard />
        </div>
      </PriceProvider>
    </MarketProvider>
  )
}
