import { useState, useEffect, useMemo } from 'react'
import { MarketProvider, useMarket } from './context/MarketContext'
import { PriceProvider } from './context/PriceContext'
import { ConfigProvider } from './context/ConfigContext'
import { useConfig } from './context/ConfigContext'
import ChartGrid from './components/chartGrid/ChartGrid'
import StatsBar from './components/statsBar/StatsBar'
import RightPanel from './components/rightPanel/RightPanel'
import ChartCountSelector from './components/layout/ChartCountSelector'
import GlobalTimeframeSelector from './components/layout/GlobalTimeframeSelector'
import PasswordPrompt from './components/auth/PasswordPrompt'
import HelpModal from './components/layout/HelpModal'
import wsManager from './api/websocket'
import { FALLBACK_SYMBOL, DEFAULT_CHART_COUNT } from './constants/defaultSymbols'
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
    minHeight: '44px',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    background: '#141417',
    gap: '6px',
    flexWrap: 'wrap',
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
    marginRight: '4px',
  },
  accent: { color: '#26a69a' },

  divider: {
    width: '1px',
    height: '20px',
    background: '#2e2e38',
    flexShrink: 0,
  },

  spacer: { flex: 1 },

  /* Toggle buttons */
  toggleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '3px 8px',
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
    flexShrink: 0,
  },
  toggleBtnOn: {
    color: '#e8e8ed',
    background: '#26262d',
    borderColor: '#3e3e4a',
  },

  /* Indicator dot in MA toggle */
  indDot: {
    display: 'inline-block',
    width: '7px',
    height: '7px',
    borderRadius: '50%',
    flexShrink: 0,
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

/* ── Mobile detection hook ──────────────────────────────────────────── */

function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < breakpoint)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [breakpoint])
  return isMobile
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

function ToggleButton({ label, icon, active, onClick, title, style }) {
  return (
    <button
      style={{ ...S.toggleBtn, ...(active ? S.toggleBtnOn : {}), ...style }}
      onClick={onClick}
      title={title}
    >
      {icon && <span>{icon}</span>}
      {label}
    </button>
  )
}

/* ── Panel helpers ──────────────────────────────────────────────────── */

function buildDefaultPanels(count, configSymbols) {
  return Array.from({ length: count }, (_, i) => ({
    symbol:   configSymbols?.[i]?.id ?? FALLBACK_SYMBOL.id,
    interval: DEFAULT_INTERVAL,
  }))
}

function resizePanels(currentPanels, newCount, configSymbols) {
  if (newCount <= currentPanels.length) {
    return currentPanels.slice(0, newCount)
  }
  const extra = Array.from(
    { length: newCount - currentPanels.length },
    (_, i) => ({
      symbol:   configSymbols?.[currentPanels.length + i]?.id ?? FALLBACK_SYMBOL.id,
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

/* ── Main dashboard ─────────────────────────────────────────────────── */

function Dashboard({ showStats, showSidebar, columns, activeIndicators }) {
  const { coinList } = useMarket()
  const { config } = useConfig()

  const [chartCount, setChartCount] = useLocalStorage('hl-monitor-count',  DEFAULT_CHART_COUNT)
  const [rawPanels,  setRawPanels]  = useLocalStorage('hl-monitor-panels', buildDefaultPanels(DEFAULT_CHART_COUNT, config.symbols))

  const panels = useMemo(() => {
    const sanitized = (Array.isArray(rawPanels) ? rawPanels : [])
      .map(p => sanitizePanel(p, FALLBACK_SYMBOL))
    return resizePanels(sanitized, chartCount, config.symbols)
  }, [rawPanels, chartCount, config.symbols])

  const [focusedPanel, setFocusedPanel] = useState(null)

  useEffect(() => {
    if (coinList.length === 0) return
    const known = new Set(coinList.map(c => c.name))
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : []
      return arr.map(p => ({
        ...sanitizePanel(p, FALLBACK_SYMBOL),
        symbol: known.has(p?.symbol)
            ? p.symbol
            : p?.symbol?.includes(':')
              ? p.symbol
              : FALLBACK_SYMBOL.id,
      }))
    })
  }, [coinList]) // eslint-disable-line react-hooks/exhaustive-deps

  function handlePanelChange(idx, changes) {
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? [...prev] : buildDefaultPanels(chartCount, config.symbols)
      arr[idx] = { ...(arr[idx] ?? {}), ...changes }
      return arr
    })
  }

  function handleCountChange(newCount) {
    setChartCount(newCount)
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : []
      return resizePanels(arr, newCount, config.symbols)
    })
    if (focusedPanel !== null && focusedPanel >= newCount) setFocusedPanel(null)
  }

  function handleGlobalTf(interval) {
    setRawPanels(prev => {
      const arr = Array.isArray(prev) ? prev : buildDefaultPanels(chartCount)
      return arr.map(p => ({ ...p, interval }))
    })
  }

  const globalInterval = useMemo(() => {
    if (!panels.length) return null
    const first = panels[0].interval
    return panels.every(p => p.interval === first) ? first : null
  }, [panels])

  useKeyboardShortcuts({ focusedPanel, setFocusedPanel, panels, onPanelChange: handlePanelChange })

  return (
    <>
      {showStats && <StatsBar panels={panels} />}

      <div style={S.content}>
        <ChartGrid
          panels={panels}
          focusedPanel={focusedPanel}
          onPanelChange={handlePanelChange}
          onFocus={setFocusedPanel}
          columns={columns}
          activeIndicators={activeIndicators}
        />
        {showSidebar && <RightPanel panels={panels} />}
      </div>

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

function AppContent() {
  const { config, resetLayout } = useConfig()
  const isMobile = useIsMobile()

  /* ── Desktop layout toggles (persisted) ───────────────────────────── */
  const [showStats,   setShowStats]   = useLocalStorage('hl-monitor-stats',   true)
  const [showSidebar, setShowSidebar] = useLocalStorage('hl-monitor-sidebar', true)

  /* ── Mobile layout toggles (separate keys, default from config) ───── */
  const mobileCfg = config.mobileLayout ?? {}
  const [mobileColumns,  setMobileColumns]  = useLocalStorage('hl-monitor-mobile-cols',    mobileCfg.columns    ?? 1)
  const [mobileStats,    setMobileStats]    = useLocalStorage('hl-monitor-mobile-stats',   !(mobileCfg.hideStats   ?? true))
  const [mobileSidebar,  setMobileSidebar]  = useLocalStorage('hl-monitor-mobile-sidebar', !(mobileCfg.hideSidebar ?? true))

  /* Effective values — switch between mobile and desktop */
  const effectiveShowStats   = isMobile ? mobileStats   : showStats
  const effectiveShowSidebar = isMobile ? mobileSidebar : showSidebar
  const effectiveColumns     = isMobile ? mobileColumns : null

  /* ── Indicator toggle state (persisted, defaults from config) ──────── */
  const [indicatorToggles, setIndicatorToggles] = useLocalStorage(
    'hl-monitor-indicators',
    Object.fromEntries((config.indicators ?? []).map(ind => [`${ind.type}${ind.period}`, ind.enabled]))
  )

  const activeIndicators = useMemo(() =>
    (config.indicators ?? []).filter(ind => indicatorToggles[`${ind.type}${ind.period}`] ?? ind.enabled),
    [config.indicators, indicatorToggles]
  )

  /* ── Help modal ─────────────────────────────────────────────────────── */
  const [showHelp, setShowHelp] = useState(false)

  /* ── Dashboard controls bridge ─────────────────────────────────────── */
  const [dashControls, setDashControls] = useState(null)
  useEffect(() => {
    function handler(e) { setDashControls(e.detail) }
    window.addEventListener(CONTROL_EVENT, handler)
    return () => window.removeEventListener(CONTROL_EVENT, handler)
  }, [])

  /* ── Keyboard: ? = help modal ──────────────────────────────────────── */
  useEffect(() => {
    function handler(e) {
      if (e.key === '?' && document.activeElement?.tagName !== 'INPUT') {
        setShowHelp(v => !v)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  /* ── Toggle indicator helper ────────────────────────────────────────── */
  function toggleIndicator(key) {
    setIndicatorToggles(prev => ({ ...prev, [key]: !(prev[key] ?? false) }))
  }

  return (
    <div style={S.app}>

      <PasswordPrompt />
      <HelpModal open={showHelp} onClose={() => setShowHelp(false)} />

      {/* ── Header ───────────────────────────────────────────────────── */}
      <header style={S.header}>

        {/* Logo */}
        <div style={S.logo}>
          <span style={S.accent}>◈</span>
          <span>Hyperliquid<span style={S.accent}>Monitor</span></span>
        </div>

        <div style={S.divider} />

        {/* Chart count */}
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

        <div style={S.divider} />

        {/* ── MA indicator toggles ─────────────────────────────────── */}
        {(config.indicators ?? []).map(ind => {
          const key    = `${ind.type}${ind.period}`
          const active = indicatorToggles[key] ?? ind.enabled
          return (
            <button
              key={key}
              style={{
                ...S.toggleBtn,
                ...(active ? { borderColor: ind.color, color: ind.color } : {}),
              }}
              onClick={() => toggleIndicator(key)}
              title={`Toggle ${ind.name}`}
            >
              <span style={{ ...S.indDot, background: active ? ind.color : '#5a5a6e' }} />
              {ind.name}
            </button>
          )
        })}

        <div style={S.spacer} />

        {/* Keyboard hint — hide on mobile to save space */}
        {!isMobile && (
          <span style={S.hint}>1–{dashControls?.chartCount ?? 4} focus · ←→ TF · Esc</span>
        )}

        {!isMobile && <div style={S.divider} />}

        {/* Stats toggle */}
        <ToggleButton
          label="Stats"
          icon={effectiveShowStats ? '▲' : '▼'}
          active={effectiveShowStats}
          onClick={() => isMobile ? setMobileStats(v => !v) : setShowStats(v => !v)}
          title={effectiveShowStats ? 'Hide stats bar' : 'Show stats bar'}
        />

        {/* Sidebar toggle */}
        <ToggleButton
          label="Sidebar"
          icon={effectiveShowSidebar ? '▐' : '▏'}
          active={effectiveShowSidebar}
          onClick={() => isMobile ? setMobileSidebar(v => !v) : setShowSidebar(v => !v)}
          title={effectiveShowSidebar ? 'Hide sidebar' : 'Show sidebar'}
        />

        {/* Mobile column toggle — only shown on mobile */}
        {isMobile && (
          <button
            style={{ ...S.toggleBtn, ...S.toggleBtnOn }}
            onClick={() => setMobileColumns(c => c === 1 ? 2 : 1)}
            title={`Switch to ${mobileColumns === 1 ? '2' : '1'} column layout`}
          >
            {mobileColumns === 1 ? '1 col' : '2 col'}
          </button>
        )}

        <div style={S.divider} />

        {/* WS status */}
        <WsStatus />

        <div style={S.divider} />

        {/* Reset */}
        <button
          onClick={resetLayout}
          style={{ ...S.toggleBtn, padding: '3px 9px' }}
          title="Clear layout and reset to defaults"
        >
          ⟲ Reset
        </button>

        <div style={S.divider} />

        {/* Help */}
        <button
          onClick={() => setShowHelp(v => !v)}
          style={{ ...S.toggleBtn, padding: '3px 9px' }}
          title="Show keyboard shortcuts (press ? anytime)"
        >
          ?
        </button>

      </header>

      {/* ── Body ─────────────────────────────────────────────────────── */}
      <div style={S.body}>
        <Dashboard
          showStats={effectiveShowStats}
          showSidebar={effectiveShowSidebar}
          columns={effectiveColumns}
          activeIndicators={activeIndicators}
        />
      </div>

    </div>
  )
}

export default function App() {
  return (
    <ConfigProvider>
      <MarketProvider>
        <PriceProvider>
          <AppContent />
        </PriceProvider>
      </MarketProvider>
    </ConfigProvider>
  )
}
