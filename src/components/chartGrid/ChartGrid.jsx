import ChartPanel from './ChartPanel'

/**
 * CSS grid configuration by chart count.
 * All modes fill the available flex space.
 *
 *  2 → 2 cols × 1 row
 *  4 → 2 cols × 2 rows
 *  6 → 3 cols × 2 rows
 *  8 → 4 cols × 2 rows
 */
const GRID_CONFIGS = {
  2: { gridTemplateColumns: '1fr 1fr',               gridTemplateRows: '1fr'     },
  4: { gridTemplateColumns: '1fr 1fr',               gridTemplateRows: '1fr 1fr' },
  6: { gridTemplateColumns: '1fr 1fr 1fr',           gridTemplateRows: '1fr 1fr' },
  8: { gridTemplateColumns: '1fr 1fr 1fr 1fr',       gridTemplateRows: '1fr 1fr' },
}

export default function ChartGrid({ panels, focusedPanel, onPanelChange, onFocus, columns, activeIndicators }) {
  const count  = panels.length
  const config = GRID_CONFIGS[count] ?? GRID_CONFIGS[4]

  const gridStyle = {
    display: 'grid',
    gap: '6px',
    flex: 1,
    minHeight: 0,
    ...config,
    // Mobile override — 1 or 2 columns
    ...(columns != null ? { gridTemplateColumns: `repeat(${columns}, 1fr)` } : {}),
  }

  return (
    <div style={gridStyle}>
      {panels.map((panel, idx) => (
        <ChartPanel
          key={idx}
          panelIndex={idx}
          symbol={panel.symbol}
          interval={panel.interval}
          isFocused={focusedPanel === idx}
          onSymbolChange={(sym) => onPanelChange(idx, { symbol: sym })}
          onIntervalChange={(iv)  => onPanelChange(idx, { interval: iv })}
          onFocus={() => onFocus(idx)}
          activeIndicators={activeIndicators}
        />
      ))}
    </div>
  )
}
