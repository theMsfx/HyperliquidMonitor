import { useEffect, useRef, useState } from 'react'
import { useMarket } from '../../context/MarketContext'
import { HIP3_SYMBOLS } from '../../constants/defaultSymbols'

const styles = {
  wrapper: {
    position: 'relative',
    minWidth: '110px',
  },
  trigger: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '4px',
    padding: '3px 8px',
    color: '#e8e8ed',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    letterSpacing: '0.02em',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 4px)',
    left: 0,
    zIndex: 100,
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '6px',
    width: '220px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
    overflow: 'hidden',
  },
  search: {
    display: 'block',
    width: '100%',
    padding: '8px 10px',
    background: '#26262d',
    border: 'none',
    borderBottom: '1px solid #2e2e38',
    color: '#e8e8ed',
    fontSize: '12px',
    outline: 'none',
  },
  list: {
    maxHeight: '240px',
    overflowY: 'auto',
  },
  item: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '6px 10px',
    cursor: 'pointer',
    fontSize: '12px',
    color: '#e8e8ed',
  },
  itemActive: {
    background: '#26262d',
    color: '#26a69a',
  },
  itemHover: {
    background: '#26262d',
  },
  coinName: {
    fontWeight: 600,
  },
  coinSub: {
    color: '#5a5a6e',
    fontSize: '11px',
  },
  sectionHeader: {
    padding: '5px 10px 3px',
    fontSize: '10px',
    fontWeight: 700,
    color: '#5a5a6e',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
  },
  sectionDivider: {
    height: '1px',
    background: '#2e2e38',
    margin: '2px 0',
  },
}

/** Returns full symbol ID: "xyz:SP500", "cash:WTI", "BTC" */
function displayName(name) {
  return name || ''
}

export default function SymbolSelector({ value, onChange }) {
  const { coinList } = useMarket()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [hovered, setHovered] = useState(null)
  const wrapperRef = useRef(null)
  const searchRef = useRef(null)

  const q = search.toLowerCase()

  const filteredHip3 = HIP3_SYMBOLS.filter(
    s => s.label.toLowerCase().includes(q) || s.id.toLowerCase().includes(q)
  )

  // Native perps — exclude any that duplicate a HIP-3 id (shouldn't happen, but safe)
  const hip3Ids = new Set(HIP3_SYMBOLS.map(s => s.id))
  const filteredNative = coinList
    .filter(c => !hip3Ids.has(c.name) && c.name.toLowerCase().includes(q))
    .slice(0, 80)

  const noResults = filteredHip3.length === 0 && filteredNative.length === 0

  // Close on outside click
  useEffect(() => {
    function handler(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Focus search input when dropdown opens
  useEffect(() => {
    if (open) searchRef.current?.focus()
  }, [open])

  function select(id) {
    onChange(id)
    setOpen(false)
    setSearch('')
  }

  function renderItem(id, label, sub) {
    const isActive = id === value
    const isHov = hovered === id
    return (
      <div
        key={id}
        style={{
          ...styles.item,
          ...(isActive ? styles.itemActive : {}),
          ...(isHov && !isActive ? styles.itemHover : {}),
        }}
        onClick={() => select(id)}
        onMouseEnter={() => setHovered(id)}
        onMouseLeave={() => setHovered(null)}
      >
        <span style={styles.coinName}>{label}</span>
        {sub && <span style={styles.coinSub}>{sub}</span>}
      </div>
    )
  }

  const isHip3 = value?.includes(':')
  const tooltip = isHip3
    ? `${value} (Macro/Commodity - limited market data)`
    : value

  return (
    <div ref={wrapperRef} style={styles.wrapper}>
      <button
        style={styles.trigger}
        onClick={() => setOpen(o => !o)}
        title={tooltip}
      >
        {displayName(value)}
        <span style={{ color: '#5a5a6e', fontSize: '10px' }}>▼</span>
      </button>

      {open && (
        <div style={styles.dropdown}>
          <input
            ref={searchRef}
            style={styles.search}
            placeholder="Search symbol…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div style={styles.list}>
            {noResults && (
              <div style={{ ...styles.item, color: '#5a5a6e' }}>No results</div>
            )}

            {/* ── HIP-3 macro/commodity section ── */}
            {filteredHip3.length > 0 && (
              <>
                <div style={styles.sectionHeader}>Macro / Commodity</div>
                {filteredHip3.map(s => renderItem(s.id, s.label, s.group))}
                {filteredNative.length > 0 && <div style={styles.sectionDivider} />}
              </>
            )}

            {/* ── Native perps section ── */}
            {filteredNative.length > 0 && (
              <>
                {filteredHip3.length > 0 && (
                  <div style={styles.sectionHeader}>All Perps</div>
                )}
                {filteredNative.map(coin =>
                  renderItem(coin.name, displayName(coin.name), null)
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
