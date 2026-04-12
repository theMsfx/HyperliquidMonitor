import { useState } from 'react'
import MarketTable from '../marketTable/MarketTable'
import TopMovers from '../topMovers/TopMovers'
import FundingChart from '../funding/FundingChart'
import CorrelationMatrix from '../correlation/CorrelationMatrix'

const TABS = [
  { id: 'markets',     label: 'Markets'     },
  { id: 'movers',      label: 'Movers'      },
  { id: 'funding',     label: 'Funding'     },
  { id: 'correlation', label: 'Correlation' },
]

const styles = {
  panel: {
    display: 'flex',
    flexDirection: 'column',
    width: '340px',
    flexShrink: 0,
    background: '#141417',
    border: '1px solid #2e2e38',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  tabBar: {
    display: 'flex',
    borderBottom: '1px solid #2e2e38',
    flexShrink: 0,
    background: '#141417',
  },
  tab: {
    flex: 1,
    padding: '7px 4px',
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.03em',
    color: '#5a5a6e',
    background: 'transparent',
    border: 'none',
    borderBottom: '2px solid transparent',
    cursor: 'pointer',
    transition: 'color 0.1s, border-color 0.1s',
    whiteSpace: 'nowrap',
  },
  tabActive: {
    color: '#e8e8ed',
    borderBottom: '2px solid #26a69a',
  },
  content: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
}

export default function RightPanel({ panels }) {
  const [activeTab, setActiveTab] = useState('markets')

  return (
    <div style={styles.panel}>
      {/* Tab bar */}
      <div style={styles.tabBar}>
        {TABS.map(t => (
          <button
            key={t.id}
            style={{ ...styles.tab, ...(activeTab === t.id ? styles.tabActive : {}) }}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div style={styles.content}>
        {activeTab === 'markets'     && <MarketTable />}
        {activeTab === 'movers'      && <TopMovers />}
        {activeTab === 'funding'     && <FundingChart panels={panels} />}
        {activeTab === 'correlation' && <CorrelationMatrix panels={panels} />}
      </div>
    </div>
  )
}
