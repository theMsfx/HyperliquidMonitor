export const LAYOUTS = [
  { id: '2x2',  label: '▪▪\n▪▪', title: '2×2 Grid'       },
  { id: '1+3',  label: '▬▪\n▬▪', title: '1 Large + 3'    },
  { id: '1x4',  label: '▬\n▬\n▬\n▬', title: '4 Rows'    },
  { id: '4x1',  label: '▪▪▪▪', title: '4 Columns'        },
]

const styles = {
  group: {
    display: 'flex',
    gap: '2px',
    alignItems: 'center',
  },
  label: {
    fontSize: '10px',
    color: '#5a5a6e',
    marginRight: '4px',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  btn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '28px',
    height: '24px',
    background: 'transparent',
    border: '1px solid transparent',
    borderRadius: '3px',
    color: '#5a5a6e',
    cursor: 'pointer',
    fontSize: '9px',
    lineHeight: 1.1,
    whiteSpace: 'pre',
    transition: 'color 0.1s, background 0.1s, border-color 0.1s',
  },
  btnActive: {
    background: '#26262d',
    border: '1px solid #2e2e38',
    color: '#26a69a',
  },
}

export default function LayoutToggle({ layout, onChange }) {
  return (
    <div style={styles.group}>
      <span style={styles.label}>Layout</span>
      {LAYOUTS.map(l => (
        <button
          key={l.id}
          style={{ ...styles.btn, ...(layout === l.id ? styles.btnActive : {}) }}
          title={l.title}
          onClick={() => onChange(l.id)}
        >
          {l.label}
        </button>
      ))}
    </div>
  )
}
