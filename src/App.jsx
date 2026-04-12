import { useState, useEffect } from 'react'
import { MarketProvider, useMarket } from './context/MarketContext'
import { PriceProvider } from './context/PriceContext'
import ChartGrid from './components/chartGrid/ChartGrid'
import StatsBar from './components/statsBar/StatsBar'
import RightPanel from './components/rightPanel/RightPanel'
import LayoutToggle from './components/layout/LayoutToggle'
import wsManager from './api/websocket'
import { DEFAULT_SYMBOLS, FALLBACK_SYMBOL } from './constants/defaultSymbols'
import { DEFAULT_INTERVAL } from './constants/intervals'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

/* ── Styles ─────────────────────────────────────────────────────────── */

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
    padding: '0 12px',
    height: '42px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    background: '#141417',
    gap: '12px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '7px',
    fontWeight: 700,
    fontSize: '14px',
    letterSpacing: '0.04em',
    color: '#e8e8ed',
    flexShrink: 0,
  },
  logoAccent: { color: '#26a69a' },
  headerCenter: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexShrink: 0,
  },
  shortcutHint: {
    fontSize: '10px',
    color: '#5a5a6e',
    letterSpacing: '0.03em',
    whiteSpace: 'nowrap',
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
    whiteSpace: 'nowrap',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
  },
  content: {
    display: 'flex',
    flex: 1,
    gap: '6px',
    padding: '6px',
    minHeight: 0,
    overflow: 'hidden',
  },
}

const STATUS_COLORS = {
  connected:    '#26a69a',
  connecting:   '#f59e0b',
  disconnected: '#ef5350',
}

/* ── WS status ──────────────────────────────────────────────────────── */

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

/* ── Panel helpers ──────────────────────────────────────────────────── */

function defaultPanels() {
  return DEFAULT_SYMBOLS.map(sym => ({ symbol: sym.id, interval: DEFAULT_INTERVAL }))
}

function sanitizePanels(panels) {
  if (!Array.isArray(panels) || panels.length !== 4) return defaultPanels()
  return panels.map(p => ({
    symbol:   typeof p?.symbol   === 'string' ? p.symbol   : DEFAULT_SYMBOLS[0].id,
    interval: typeof p?.interval === 'string' ? p.interval : DEFAULT_INTERVAL,
  }))
}

/* ── Dashboard ──────────────────────────────────────────────────────── */

function Dashboard() {
  const { coinList } = useMarket()

  const [panels,       setPanels]       = useLocalStorage('hl-monitor-panels',  defaultPanels())
  const [layout,       setLayout]       = useLocalStorage('hl-monitor-layout',  '2x2')
  const [focusedPanel, setFocusedPanel] = useState(null)

  // Validate symbols once coin list loads
  useEffect(() => {
    if (coinList.length === 0) return
    const known = new Set(coinList.map(c => c.name))
    setPanels(prev =>
      sanitizePanels(prev).map(p => ({
        ...p,
        symbol: known.has(p.symbol) ? p.symbol : FALLBACK_SYMBOL.id,
      }))
    )
  }, [coinList]) // eslint-disable-line react-hooks/exhaustive-deps

  function handlePanelChange(idx, changes) {
    setPanels(prev => prev.map((p, i) => (i === idx ? { ...p, ...changes } : p)))
  }

  useKeyboardShortcuts({
    focusedPanel,
    setFocusedPanel,
    panels,
    onPanelChange: handlePanelChange,
  })

  return (
    <div style={styles.body}>
      <StatsBar panels={panels} />
      <div style={styles.content}>
        <ChartGrid
          panels={panels}
          layout={layout}
          focusedPanel={focusedPanel}
          onPanelChange={handlePanelChange}
          onFocus={setFocusedPanel}
        />
        <RightPanel panels={panels} />
      </div>
    </div>
  )
}

/* ── Root ───────────────────────────────────────────────────────────── */

function HeaderWithLayout() {
  // Layout toggle lives here so it can share persisted state with Dashboard
  // We use a separate localStorage read just for the button group display
  const [layout, setLayout] = useLocalStorage('hl-monitor-layout', '2x2')

  return (
    <header style={styles.header}>
      <div style={styles.logo}>
        <span style={styles.logoAccent}>◈</span>
        <span>Hyperliquid<span style={styles.logoAccent}>Monitor</span></span>
      </div>

      <div style={styles.headerCenter}>
        <LayoutToggle layout={layout} onChange={setLayout} />
      </div>

      <div style={styles.headerRight}>
        <span style={styles.shortcutHint}>1–4 focus · ←→ TF · Esc</span>
        <WsStatus />
      </div>
    </header>
  )
}

export default function App() {
  return (
    <MarketProvider>
      <PriceProvider>
        <div style={styles.app}>
          <HeaderWithLayout />
          <Dashboard />
        </div>
      </PriceProvider>
    </MarketProvider>
  )
}
