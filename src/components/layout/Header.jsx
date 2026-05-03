import { useConfig } from '../../context/ConfigContext'

export default function Header() {
  const { resetLayout } = useConfig()

  return (
    <header
      style={{
        background: '#1c1c21',
        borderBottom: '1px solid #2e2e38',
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <h1
        style={{
          color: '#e8e8ed',
          fontSize: '14px',
          fontWeight: 600,
          letterSpacing: '0.02em',
          margin: 0,
        }}
      >
        HyperliquidMonitor
      </h1>

      <button
        onClick={resetLayout}
        style={{
          padding: '6px 12px',
          background: '#2e2e38',
          border: '1px solid #3a3a45',
          borderRadius: '4px',
          color: '#e8e8ed',
          fontSize: '11px',
          fontWeight: 600,
          cursor: 'pointer',
          letterSpacing: '0.02em',
          transition: 'all 0.2s',
        }}
        onMouseEnter={e => {
          e.target.style.background = '#3a3a45'
          e.target.style.borderColor = '#4a4a55'
        }}
        onMouseLeave={e => {
          e.target.style.background = '#2e2e38'
          e.target.style.borderColor = '#3a3a45'
        }}
      >
        Reset Layout
      </button>
    </header>
  )
}
