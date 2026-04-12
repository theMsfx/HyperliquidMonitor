import { INTERVALS } from '../../constants/intervals'

const styles = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  },
  label: {
    fontSize: '10px',
    color: '#5a5a6e',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    marginRight: '2px',
  },
  btn: {
    padding: '3px 7px',
    fontSize: '11px',
    fontWeight: 500,
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '3px',
    color: '#5a5a6e',
    cursor: 'pointer',
    letterSpacing: '0.02em',
    whiteSpace: 'nowrap',
    transition: 'color 0.1s, background 0.1s',
  },
  btnActive: {
    background: '#26262d',
    border: '1px solid #2e2e38',
    color: '#26a69a',
    fontWeight: 600,
  },
}

/**
 * Global timeframe selector — sets all chart panels at once.
 * Shows "—" as active state when panels have mixed timeframes.
 *
 * @param {string|null} activeInterval  — common interval across all panels, or null if mixed
 * @param {Function}    onChange        — (interval) => void — called with the chosen TF
 */
export default function GlobalTimeframeSelector({ activeInterval, onChange }) {
  return (
    <div style={styles.wrapper}>
      <span style={styles.label}>All</span>
      {INTERVALS.map(({ label, value }) => (
        <button
          key={value}
          style={{
            ...styles.btn,
            ...(activeInterval === value ? styles.btnActive : {}),
          }}
          title={`Set all charts to ${label}`}
          onClick={() => onChange(value)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
