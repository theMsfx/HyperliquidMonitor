import { createContext, useContext, useEffect, useState } from 'react'

const ConfigContext = createContext(null)

// Default config fallback
const DEFAULT_CONFIG = {
  password: null,
  symbols: [
    { id: 'BTC',          label: 'BTC'      },
    { id: 'xyz:SP500',    label: 'SP500'    },
    { id: 'cash:WTI',     label: 'WTI'      },
    { id: 'xyz:XYZ100',   label: 'XYZ100'   },
    { id: 'ETH',          label: 'ETH'      },
    { id: 'SOL',          label: 'SOL'      },
    { id: 'xyz:GOLD',     label: 'GOLD'     },
    { id: 'xyz:SILVER',   label: 'SILVER'   },
  ],
  chartCount: 4,
  timeframes: ['1m', '5m', '15m', '1h', '4h', '1D'],
  defaultTimeframe: '15m',
  chartRightOffset: 5,
  indicators: [
    { enabled: true,  name: 'EMA 20',  type: 'EMA', period: 20,  color: 'rgba(38,220,180,0.65)'  },
    { enabled: true,  name: 'SMA 50',  type: 'SMA', period: 50,  color: 'rgba(80,140,255,0.65)'  },
    { enabled: false, name: 'SMA 100', type: 'SMA', period: 100, color: 'rgba(255,170,40,0.65)'  },
    { enabled: false, name: 'SMA 200', type: 'SMA', period: 200, color: 'rgba(239,100,100,0.65)' },
  ],
  mobileLayout: {
    columns:     1,
    hideStats:   true,
    hideSidebar: true,
  },
  version: '1.1.0',
}

export function ConfigProvider({ children }) {
  const [cfg, setCfg] = useState(DEFAULT_CONFIG)
  const [isAuthed, setIsAuthed] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Load config.json at startup
    fetch('/src/config.json')
      .then(r => r.json())
      .then(data => {
        setCfg(data)
        setIsAuthed(!data.password)
        setLoading(!!data.password)
      })
      .catch(() => {
        // Fallback to default config
        setCfg(DEFAULT_CONFIG)
        setIsAuthed(true)
        setLoading(false)
      })
  }, [])

  const authenticate = (password) => {
    // Simple check — in production, hash and compare
    if (password === cfg.password) {
      setIsAuthed(true)
      setLoading(false)
      return true
    }
    return false
  }

  const resetLayout = () => {
    // Clear localStorage panel configs, reload
    localStorage.removeItem('hl-monitor-panels')
    localStorage.removeItem('hl-monitor-count')
    window.location.reload()
  }

  const value = {
    config: cfg,
    isAuthed,
    loading,
    authenticate,
    resetLayout,
  }

  return (
    <ConfigContext.Provider value={value}>
      {children}
    </ConfigContext.Provider>
  )
}

export function useConfig() {
  const ctx = useContext(ConfigContext)
  if (!ctx) throw new Error('useConfig must be inside ConfigProvider')
  return ctx
}
