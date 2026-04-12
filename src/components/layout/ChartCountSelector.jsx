import { VALID_CHART_COUNTS } from '../../constants/defaultSymbols'

const styles = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },
  label: {
    fontSize: '10px',
    color: '#5a5a6e',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
  select: {
    background: '#1c1c21',
    border: '1px solid #2e2e38',
    borderRadius: '4px',
    color: '#e8e8ed',
    fontSize: '12px',
    fontWeight: 600,
    padding: '3px 22px 3px 8px',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%235a5a6e'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 6px center',
    minWidth: '84px',
  },
}

export default function ChartCountSelector({ count, onChange }) {
  return (
    <div style={styles.wrapper}>
      <span style={styles.label}>Charts</span>
      <select
        style={styles.select}
        value={count}
        onChange={e => onChange(parseInt(e.target.value, 10))}
      >
        {VALID_CHART_COUNTS.map(n => (
          <option key={n} value={n}>{n} Charts</option>
        ))}
      </select>
    </div>
  )
}
