import { useState, useEffect, useMemo } from 'react'
import { MarketProvider, useMarket } from './context/MarketContext'
import { PriceProvider } from './context/PriceContext'
import ChartGrid from './components/chartGrid/ChartGrid'
import StatsBar from './components/statsBar/StatsBar'
import RightPanel from './components/rightPanel/RightPanel'
import ChartCountSelector from './components/layout/ChartCountSelector'
import GlobalTimeframeSelector from './components/layout/GlobalTimeframeSelector'
import wsManager from './api/websocket'
import { ALL_DEFAULT_SYMBOLS, FALLBACK_SYMBOL, DEFAULT_CHART_COUNT } from './constants/defaultSymbols'
import { DEFAULT_INTERVAL } from './constants/intervals'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

/* ── Styles ─────────────────────────────────────────────────────────── */

const S = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    overflow: 'hidden',
    background: '#0d0d0f',
  },

  /* Header */
  header: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px',
    height: '44px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    background: '#141417',
    gap: '10px',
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
    marginRight: '6px',
  },
  accent: { color: '#26a69a' },

  divider: {
    width: '1px',
    height: '20px',
    background: '#2e2e38',
    flexShrink: 0,
  },

  spacer: { flex: 1 },

  /* Toggle buttons (Sidebar / Stats) */
  toggleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '3px 9px',
    background: 'transparent',
    border: '1px solid #2e2e38',
    borderRadius: '4px',
    color: '#5a5a6e',
    fontSize: '11px',
    fontWeight: 500,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'color 0.12s, background 0.12s, border-color 0.12s',
    letterSpacing: '0.02em',
  },
  toggleBtnOn: {
    color: '#e8e8ed',
    background: '#26262d',
    borderColor: '#3e3e4a',
  },

  /* WS status */
  statusDot: {
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    display: 'inline-block',
  },
  statusLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '11px',
    color: '#5a5a6e',
    whiteSpace: 'nowrap',
  },

  /* Keyboard hint */
  hint: {
    fontSize: '10px',
    color: '#5a5a6e',
    letterSpacing: '0.03em',
    whiteSpace: 'nowrap',
  },

  /* Body */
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

/* ── WS status indicator ────────────────────────────────────────────── */

function WsStatus() {
  const [status, setStatus] = useState(wsManager.status)
  useEffect(() => wsManager.onStatus(setStatus), [])
  return (
    <div style={S.statusLabel}>
      <span style={{ ...S.statusDot, background: STATUS_COLORS[status] ?? '#5a5a6e' }} />
      {status}
    </div>
  )
}

/* ── Toggle button ──────────────────────────────────────────────────── */

function ToggleButton({ label, icon, active, onClick, title }) {
  return (
    <button
      style={{ ...S.toggleBtn, ...(active ? S.toggleBtnOn : {}) }}
      onClick={onClick}
      title={title}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  )
}

/* ── Panel helpers ──────────────────────────────────────────────────── */

function buildDefaultPanels(count) {
  return Array.from({ length: count }, (_, i) => ({
    symbol:   ALL_DEFAULT_SYMBOLS[i]?.id ?? FALLBACK_SYMBOL.id,
    interval: DEFAULT_INTERVAL,
  }))
}

function resizePanels(currentPanels, newCount) {
  if (newCount <= currentPanels.length) {
    return currentPanels.slice(0, newCount)
  }
  const extra = Array.from(
    { length: newCount - currentPanels.length },
    (_, i) => ({
      symbol:   ALL_DEFAULT_SYMBOLS[currentPanels.length + i]?.id ?? FALLBACK_SYMBOL.id,
      interval: DEFAULT_INTERVAL,
    })
  )
  return [...currentPanels, ...extra]
}

function sanitizePanel(p, fallback) {
  return {
    symbol:   typeof p?.symbol   === 'string' ? p.symbol   : fallback.id,
    interval: typeof p?.interval === 'string' ? p.interval : DEFAULT_INTERVAL,
  }
}

/* ── Main dashboard (inside context providers) ──────────────────────── */

function Dashboard({ showStats, showSidebar }) {
  const { coinList } = useMarket()

  /* Persisted state */
  const [chartCount,   setChartCount]   = useLocalStorage('hl-monitor-count',   DEFAULT_CHART_COUNT)
  const [rawPanels,    setRawPanels]    = useLocalStorage('hl-monitor-panels',   buildDefaultPanels(DEFAULT_CHART_COUNT))

  /* Derive panels: sanitize + resize to current chartCount */
  const panels = useMemo(() => {
    const sanitized = (Array.isArray(rawPanels) ? rawPanels : [])
      .map(p => sanitizePanel(p, FALLBACK_SYMBOL))
    return resizePanels(sanitized, chartCount)
  }, [rawPanels, chartCount])

  /* Focused panel for keyboard nav */
  const [focusedPanel, setFocusedPanel] = useState(null)

  /* Validate symbols against live coin list */
  useEffect(() => {
    if (coinList.length === 0) return
    const known = new Set(coinList.map(c => c.name))
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : []
      return arr.map(p => ({
        ...sanitizePanel(p, FALLBACK_SYMBOL),
        symbol: known.has(p?.symbol) ? p.symbol : FALLBACK_SYMBOL.id,
      }))
    })
  }, [coinList]) // eslint-disable-line react-hooks/exhaustive-deps

  /* Change a single panel */
  function handlePanelChange(idx, changes) {
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? [...prev] : buildDefaultPanels(chartCount)
      arr[idx] = { ...(arr[idx] ?? {}), ...changes }
      return arr
    })
  }

  /* Change chart count — resize panels array */
  function handleCountChange(newCount) {
    setChartCount(newCount)
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : []
      return resizePanels(arr, newCount)
    })
    if (focusedPanel !== null && focusedPanel >= newCount) setFocusedPanel(null)
  }

  /* Global timeframe — set all panels to same TF */
  function handleGlobalTf(interval) {
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : buildDefaultPanels(chartCount)
      return arr.map(p => ({ ...p, interval }))
    })
  }

  /* Common TF across all panels (null = mixed) */
  const globalInterval = useMemo(() => {
    if (!panels.length) return null
    const first = panels[0].interval
    return panels.every(p => p.interval === first) ? first : null
  }, [panels])

  /* Keyboard shortcuts */
  useKeyboardShortcuts({
    focusedPanel,
    setFocusedPanel,
    panels,
    onPanelChange: handlePanelChange,
  })

  return (
    <>
      {/* ── Controls exposed upward via render props pattern (shared state) */}
      {/* These are rendered by Header via context — simpler: we expose via window event */}
      {/* Actually we lift controls into a separate context-free component above */}

      {showStats && <StatsBar panels={panels} />}

      <div style={S.content}>
        <ChartGrid
          panels={panels}
          focusedPanel={focusedPanel}
          onPanelChange={handlePanelChange}
          onFocus={setFocusedPanel}
        />
        {showSidebar && <RightPanel panels={panels} />}
      </div>

      {/* Expose chart controls to header via a portal-style hidden element */}
      <DashboardHeaderControls
        chartCount={chartCount}
        onCountChange={handleCountChange}
        globalInterval={globalInterval}
        onGlobalTf={handleGlobalTf}
      />
    </>
  )
}

/* ── Bridge: exposes dashboard controls into the header ─────────────── */
// We use a simple event-based bridge so the header can render dropdowns
// that are logically owned by Dashboard state.

const CONTROL_EVENT = 'hl-dashboard-controls'

function DashboardHeaderControls({ chartCount, onCountChange, globalInterval, onGlobalTf }) {
  useEffect(() => {
    const event = new CustomEvent(CONTROL_EVENT, {
      detail: { chartCount, onCountChange, globalInterval, onGlobalTf },
    })
    window.dispatchEvent(event)
  })
  return null
}

/* ── Root App ───────────────────────────────────────────────────────── */

export default function App() {
  /* UI visibility toggles — persisted */
  const [showStats,   setShowStats]   = useLocalStorage('hl-monitor-stats',   true)
  const [showSidebar, setShowSidebar] = useLocalStorage('hl-monitor-sidebar', true)

  /* Dashboard controls received via event bridge */
  const [dashControls, setDashControls] = useState(null)

  useEffect(() => {
    function handler(e) { setDashControls(e.detail) }
    window.addEventListener(CONTROL_EVENT, handler)
    return () => window.removeEventListener(CONTROL_EVENT, handler)
  }, [])

  return (
    <MarketProvider>
      <PriceProvider>
        <div style={S.app}>

          {/* ── Header ─────────────────────────────────────────────── */}
          <header style={S.header}>

            {/* Logo */}
            <div style={S.logo}>
              <span style={S.accent}>◈</span>
              <span>Hyperliquid<span style={S.accent}>Monitor</span></span>
            </div>

            <div style={S.divider} />

            {/* Chart count selector */}
            {dashControls && (
              <ChartCountSelector
                count={dashControls.chartCount}
                onChange={dashControls.onCountChange}
              />
            )}

            <div style={S.divider} />

            {/* Global timeframe */}
            {dashControls && (
              <GlobalTimeframeSelector
                activeInterval={dashControls.globalInterval}
                onChange={dashControls.onGlobalTf}
              />
            )}

            <div style={S.spacer} />

            {/* Keyboard shortcut hint */}
            <span style={S.hint}>1–{dashControls?.chartCount ?? 4} focus · ←→ TF · Esc</span>

            <div style={S.divider} />

            {/* Stats bar toggle */}
            <ToggleButton
              label="Stats"
              icon={showStats ? '▲' : '▼'}
              active={showStats}
              onClick={() => setShowStats(v => !v)}
              title={showStats ? 'Hide stats bar' : 'Show stats bar'}
            />

            {/* Sidebar toggle */}
            <ToggleButton
              label="Sidebar"
              icon={showSidebar ? '▐' : '▏'}
              active={showSidebar}
              onClick={() => setShowSidebar(v => !v)}
              title={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
            />

            <div style={S.divider} />

            {/* WS status */}
            <WsStatus />
          </header>

          {/* ── Body ───────────────────────────────────────────────── */}
          <div style={S.body}>
            <Dashboard showStats={showStats} showSidebar={showSidebar} />
          </div>

        </div>
      </PriceProvider>
    </MarketProvider>
  )
}
