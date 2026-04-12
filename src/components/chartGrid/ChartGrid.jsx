import ChartPanel from './ChartPanel'

/**
 * CSS grid configuration per layout mode.
 * All modes fill the available flex space.
 */
const GRID_STYLES = {
  '2x2': {
    gridTemplateColumns: '1fr 1fr',
    gridTemplateRows:    '1fr 1fr',
  },
  '1+3': {
    gridTemplateColumns: '2fr 1fr',
    gridTemplateRows:    '1fr 1fr',
  },
  '1x4': {
    gridTemplateColumns: '1fr',
    gridTemplateRows:    'repeat(4, 1fr)',
  },
  '4x1': {
    gridTemplateColumns: 'repeat(4, 1fr)',
    gridTemplateRows:    '1fr',
  },
}

/**
 * For the 1+3 layout, the first panel spans 2 rows.
 */
function panelStyle(layout, idx) {
  if (layout === '1+3' && idx === 0) {
    return { gridRow: '1 / span 2' }
  }
  return {}
}

export default function ChartGrid({ panels, layout = '2x2', focusedPanel, onPanelChange, onFocus }) {
  const gridStyle = {
    display: 'grid',
    gap: '6px',
    flex: 1,
    minHeight: 0,
    ...(GRID_STYLES[layout] ?? GRID_STYLES['2x2']),
  }

  return (
    <div style={gridStyle}>
      {panels.map((panel, idx) => (
        <div key={idx} style={panelStyle(layout, idx)}>
          <ChartPanel
            panelIndex={idx}
            symbol={panel.symbol}
            interval={panel.interval}
            isFocused={focusedPanel === idx}
            onSymbolChange={(sym) => onPanelChange(idx, { symbol: sym })}
            onIntervalChange={(iv)  => onPanelChange(idx, { interval: iv })}
            onFocus={() => onFocus(idx)}
          />
        </div>
      ))}
    </div>
  )
}
