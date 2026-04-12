import ChartPanel from './ChartPanel'

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows: '1fr 1fr',
    gap: '6px',
    flex: 1,
    minHeight: 0,
  },
}

/**
 * 2×2 grid of ChartPanels.
 * @param {Array} panels   — [{symbol, interval}, ...]  (4 items)
 * @param {Function} onPanelChange — (index, {symbol?, interval?}) => void
 */
export default function ChartGrid({ panels, onPanelChange }) {
  return (
    <div style={styles.grid}>
      {panels.map((panel, idx) => (
        <ChartPanel
          key={idx}
          symbol={panel.symbol}
          interval={panel.interval}
          onSymbolChange={(sym) => onPanelChange(idx, { symbol: sym })}
          onIntervalChange={(iv) => onPanelChange(idx, { interval: iv })}
        />
      ))}
    </div>
  )
}
