import { useEffect, useRef } from 'react'

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5000,
  },
  modal: {
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '8px',
    padding: '24px 32px',
    maxWidth: '520px',
    maxHeight: '80vh',
    overflowY: 'auto',
    boxShadow: '0 16px 48px rgba(0,0,0,0.8)',
  },
  title: {
    fontSize: '18px',
    fontWeight: 700,
    color: '#e8e8ed',
    marginBottom: '16px',
    letterSpacing: '0.02em',
  },
  section: {
    marginBottom: '16px',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 700,
    color: '#8e8ea0',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '8px',
  },
  shortcut: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '6px 0',
    fontSize: '12px',
    color: '#e8e8ed',
  },
  key: {
    display: 'inline-block',
    minWidth: '28px',
    padding: '2px 6px',
    background: '#26262d',
    border: '1px solid #2e2e38',
    borderRadius: '3px',
    textAlign: 'center',
    fontSize: '11px',
    fontWeight: 600,
    color: '#8e8ea0',
    fontFamily: 'monospace',
  },
  description: {
    flex: 1,
    color: '#8e8ea0',
  },
  footer: {
    marginTop: '16px',
    paddingTop: '12px',
    borderTop: '1px solid #2e2e38',
    fontSize: '11px',
    color: '#5a5a6e',
  },
  closeHint: {
    textAlign: 'center',
    marginTop: '12px',
    fontSize: '11px',
    color: '#5a5a6e',
  },
}

export default function HelpModal({ open, onClose }) {
  const overlayRef = useRef(null)

  useEffect(() => {
    if (!open) return

    function handler(e) {
      if (e.key === 'Escape' || e.key === '?') {
        onClose()
      }
      // Close on overlay click
      if (e.target === overlayRef.current) {
        onClose()
      }
    }

    window.addEventListener('keydown', handler)
    overlayRef.current?.addEventListener('click', handler)
    return () => {
      window.removeEventListener('keydown', handler)
      overlayRef.current?.removeEventListener('click', handler)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div ref={overlayRef} style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.title}>Keyboard Shortcuts</div>

        {/* Chart Navigation */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Chart Navigation</div>
          {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
            <div key={n} style={styles.shortcut}>
              <span style={styles.key}>{n}</span>
              <span style={styles.description}>Focus chart {n} (press again to unfocus)</span>
            </div>
          ))}
        </div>

        {/* Timeframe Navigation */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Timeframe (When Chart Focused)</div>
          <div style={styles.shortcut}>
            <span style={styles.key}>←</span>
            <span style={styles.description}>Previous timeframe</span>
          </div>
          <div style={styles.shortcut}>
            <span style={styles.key}>→</span>
            <span style={styles.description}>Next timeframe</span>
          </div>
        </div>

        {/* Other Controls */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Other Controls</div>
          <div style={styles.shortcut}>
            <span style={styles.key}>Esc</span>
            <span style={styles.description}>Unfocus all charts</span>
          </div>
          <div style={styles.shortcut}>
            <span style={styles.key}>?</span>
            <span style={styles.description}>Show/hide this help</span>
          </div>
        </div>

        <div style={styles.footer}>
          Available timeframes depend on configuration. HIP-3 symbols (macro/commodities) have limited market data from the API.
        </div>

        <div style={styles.closeHint}>
          Press <span style={styles.key}>Esc</span> or <span style={styles.key}>?</span> to close
        </div>
      </div>
    </div>
  )
}
