import { INTERVALS } from '../../constants/intervals'

const styles = {
  group: {
    display: 'flex',
    gap: '2px',
  },
  btn: {
    padding: '3px 7px',
    fontSize: '11px',
    fontWeight: 500,
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '3px',
    color: '#8e8ea0',
    cursor: 'pointer',
    letterSpacing: '0.02em',
    transition: 'color 0.1s, background 0.1s',
  },
  btnActive: {
    background: '#26262d',
    border: '1px solid #2e2e38',
    color: '#e8e8ed',
  },
}

export default function TimeframeSelector({ value, onChange }) {
  return (
    <div style={styles.group}>
      {INTERVALS.map(({ label, value: v }) => (
        <button
          key={v}
          style={{ ...styles.btn, ...(value === v ? styles.btnActive : {}) }}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
