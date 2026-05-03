import { useEffect } from 'react'
import { INTERVALS } from '../constants/intervals'

/**
 * Global keyboard shortcuts for the dashboard.
 *
 * Keys:
 *   1 / 2 / 3 / 4 / 5 / 6 / 7 / 8  — focus chart panel at that index (or unfocus if already focused)
 *   Escape                           — unfocus all panels
 *   ArrowLeft                        — previous timeframe on focused panel
 *   ArrowRight                       — next timeframe on focused panel
 *
 * @param {number|null} focusedPanel       — currently focused panel index
 * @param {Function}    setFocusedPanel    — setter for focusedPanel
 * @param {Array}       panels             — [{symbol, interval}, ...]
 * @param {Function}    onPanelChange      — (index, {interval}) => void
 */
export function useKeyboardShortcuts({
  focusedPanel,
  setFocusedPanel,
  panels,
  onPanelChange,
}) {
  useEffect(() => {
    function handler(e) {
      // Ignore when focus is inside an input/select
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      switch (e.key) {
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8': {
          const idx = parseInt(e.key, 10) - 1
          if (idx < panels.length) {
            setFocusedPanel(prev => prev === idx ? null : idx)
          }
          break
        }
        case 'Escape': {
          setFocusedPanel(null)
          break
        }
        case 'ArrowLeft':
        case 'ArrowRight': {
          if (focusedPanel == null) break
          e.preventDefault()
          const panel = panels[focusedPanel]
          if (!panel) break
          const currentIdx = INTERVALS.findIndex(i => i.value === panel.interval)
          if (currentIdx === -1) break
          const next = e.key === 'ArrowLeft'
            ? Math.max(0, currentIdx - 1)
            : Math.min(INTERVALS.length - 1, currentIdx + 1)
          if (next !== currentIdx) {
            onPanelChange(focusedPanel, { interval: INTERVALS[next].value })
          }
          break
        }
        default:
          break
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [focusedPanel, panels, setFocusedPanel, onPanelChange])
}
