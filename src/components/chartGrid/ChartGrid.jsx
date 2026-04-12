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
 * @param {Array}    panels         — [{symbol, interval}, ...]  (4 items)
 * @param {number}   focusedPanel   — index of the focused panel (0-3), or null
 * @param {Function} onPanelChange  — (index, {symbol?, interval?}) => void
 * @param {Function} onFocus        — (index) => void
 */
export default function ChartGrid({ panels, focusedPanel, onPanelChange, onFocus }) {
  return (
    <div style={styles.grid}>
      {panels.map((panel, idx) => (
        <ChartPanel
          key={idx}
          panelIndex={idx}
          symbol={panel.symbol}
          interval={panel.interval}
          isFocused={focusedPanel === idx}
          onSymbolChange={(sym) => onPanelChange(idx, { symbol: sym })}
          onIntervalChange={(iv) => onPanelChange(idx, { interval: iv })}
          onFocus={() => onFocus(idx)}
        />
      ))}
    </div>
  )
}
