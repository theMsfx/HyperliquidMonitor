import { useContext, useEffect, useRef, useState } from 'react'
import { PriceContext } from '../../context/PriceContext'
import { usePriceAlerts } from '../../hooks/usePriceAlerts'
import { formatPrice } from '../../utils/formatters'

function displayName(id) {
  return id?.split(':').pop() ?? id
}

const sty = {
  wrapper: { position: 'relative' },
  btn: {
    display: 'flex',
    alignItems: 'center',
    gap: '3px',
    padding: '2px 6px',
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '4px',
    color: '#5a5a6e',
    cursor: 'pointer',
    fontSize: '13px',
    lineHeight: 1,
  },
  btnActive: {
    color: '#f59e0b',
    borderColor: 'rgba(245,158,11,0.3)',
    background: 'rgba(245,158,11,0.06)',
  },
  badge: {
    fontSize: '9px',
    fontWeight: 700,
    background: '#f59e0b',
    color: '#0d0d0f',
    borderRadius: '8px',
    padding: '0 4px',
    minWidth: '14px',
    textAlign: 'center',
    lineHeight: '14px',
  },
  popover: {
    position: 'absolute',
    top: 'calc(100% + 6px)',
    right: 0,
    zIndex: 200,
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '8px',
    width: '240px',
    boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
    overflow: 'hidden',
  },
  popoverHeader: {
    padding: '8px 10px',
    fontSize: '11px',
    fontWeight: 700,
    color: '#8e8ea0',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
    borderBottom: '1px solid #2e2e38',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  form: {
    padding: '8px 10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    borderBottom: '1px solid #2e2e38',
  },
  row: { display: 'flex', gap: '6px', alignItems: 'center' },
  input: {
    flex: 1,
    background: '#26262d',
    border: '1px solid #2e2e38',
    borderRadius: '4px',
    padding: '4px 8px',
    color: '#e8e8ed',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    outline: 'none',
    width: '100%',
  },
  select: {
    background: '#26262d',
    border: '1px solid #2e2e38',
    borderRadius: '4px',
    padding: '4px 6px',
    color: '#e8e8ed',
    fontSize: '12px',
    outline: 'none',
    cursor: 'pointer',
  },
  addBtn: {
    padding: '4px 10px',
    background: '#26a69a',
    border: 'none',
    borderRadius: '4px',
    color: '#0d0d0f',
    fontSize: '12px',
    fontWeight: 700,
    cursor: 'pointer',
  },
  alertList: { maxHeight: '160px', overflowY: 'auto' },
  alertRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '5px 10px',
    fontSize: '11px',
    borderBottom: '1px solid rgba(46,46,56,0.6)',
    gap: '6px',
  },
  alertText: { color: '#8e8ea0', flex: 1, fontFamily: 'var(--font-mono)', fontSize: '11px' },
  alertTriggered: { color: '#5a5a6e', textDecoration: 'line-through' },
  delBtn: {
    background: 'none',
    border: 'none',
    color: '#5a5a6e',
    cursor: 'pointer',
    fontSize: '13px',
    padding: '0 2px',
    lineHeight: 1,
  },
  emptyNote: { padding: '10px', color: '#5a5a6e', fontSize: '11px', textAlign: 'center' },
}

export default function AlertBell({ symbol }) {
  const priceCtx = useContext(PriceContext)
  const { alerts, addAlert, removeAlert, getAlertsForSymbol } = usePriceAlerts(
    priceCtx?.getPrice ?? (() => null),
    priceCtx?.version ?? 0,
  )

  const symbolAlerts = getAlertsForSymbol(symbol)
  const activeCount  = symbolAlerts.filter(a => !a.triggered).length
  const hasAny       = symbolAlerts.length > 0

  const [open,      setOpen]      = useState(false)
  const [priceVal,  setPriceVal]  = useState('')
  const [direction, setDirection] = useState('above')
  const [addError, setAddError] = useState('')
  const wrapRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    function h(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  function handleAdd() {
    const res = addAlert(symbol, priceVal, direction)
    if (!res.ok) {
      setAddError(res.reason)
      return
    }
    setAddError('')
    setPriceVal('')
  }

  const livePrice = priceCtx?.getPrice(symbol)

  return (
    <div ref={wrapRef} style={sty.wrapper}>
      <button
        style={{ ...sty.btn, ...(hasAny ? sty.btnActive : {}) }}
        title="Price Alerts"
        onClick={() => setOpen(o => !o)}
      >
        🔔
        {activeCount > 0 && <span style={sty.badge}>{activeCount}</span>}
      </button>

      {open && (
        <div style={sty.popover}>
          <div style={sty.popoverHeader}>
            <span>Alerts — {displayName(symbol)}</span>
            {livePrice && (
              <span style={{ fontFamily: 'var(--font-mono)', color: '#e8e8ed', textTransform: 'none', letterSpacing: 0 }}>
                {formatPrice(parseFloat(livePrice))}
              </span>
            )}
          </div>

          {/* Add alert form */}
          <div style={sty.form}>
            <div style={sty.row}>
              <select
                style={sty.select}
                value={direction}
                onChange={e => setDirection(e.target.value)}
              >
                <option value="above">Above</option>
                <option value="below">Below</option>
              </select>
              <input
                style={sty.input}
                type="number"
                placeholder="Price level…"
                value={priceVal}
                onChange={e => { setPriceVal(e.target.value); setAddError('') }}
                onKeyDown={e => e.key === 'Enter' && handleAdd()}
              />
            </div>
            {addError && (
              <div style={{ color: '#d9534f', fontSize: '11px' }}>{addError}</div>
            )}
            <button style={sty.addBtn} onClick={handleAdd}>Add Alert</button>
          </div>

          {/* Alert list */}
          <div style={sty.alertList}>
            {symbolAlerts.length === 0 && (
              <div style={sty.emptyNote}>No alerts for {displayName(symbol)}</div>
            )}
            {symbolAlerts.map(a => (
              <div key={a.id} style={sty.alertRow}>
                <span style={{ ...sty.alertText, ...(a.triggered ? sty.alertTriggered : {}) }}>
                  {a.direction === 'above' ? '↑' : '↓'} {a.price.toLocaleString()}
                  {a.triggered && ' ✓'}
                </span>
                <button style={sty.delBtn} onClick={() => removeAlert(a.id)} title="Remove">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
