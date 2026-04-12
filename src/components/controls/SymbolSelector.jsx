import { useEffect, useRef, useState } from 'react'
import { useMarket } from '../../context/MarketContext'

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
}

/** Returns just the coin portion of a name like "cash:WTI" → "WTI", "BTC" → "BTC" */
function displayName(name) {
  if (!name) return ''
  const parts = name.split(':')
  return parts[parts.length - 1]
}

export default function SymbolSelector({ value, onChange }) {
  const { coinList } = useMarket()
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [hovered, setHovered] = useState(null)
  const wrapperRef = useRef(null)
  const searchRef = useRef(null)

  const filtered = coinList
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .slice(0, 80) // cap render count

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

  function select(name) {
    onChange(name)
    setOpen(false)
    setSearch('')
  }

  return (
    <div ref={wrapperRef} style={styles.wrapper}>
      <button style={styles.trigger} onClick={() => setOpen(o => !o)}>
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
            {filtered.length === 0 && (
              <div style={{ ...styles.item, color: '#5a5a6e' }}>No results</div>
            )}
            {filtered.map(coin => {
              const isActive = coin.name === value
              const isHov = hovered === coin.name
              return (
                <div
                  key={coin.name}
                  style={{
                    ...styles.item,
                    ...(isActive ? styles.itemActive : {}),
                    ...(isHov && !isActive ? styles.itemHover : {}),
                  }}
                  onClick={() => select(coin.name)}
                  onMouseEnter={() => setHovered(coin.name)}
                  onMouseLeave={() => setHovered(null)}
                >
                  <span style={styles.coinName}>{displayName(coin.name)}</span>
                  {coin.name.includes(':') && (
                    <span style={styles.coinSub}>{coin.name.split(':')[0]}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
