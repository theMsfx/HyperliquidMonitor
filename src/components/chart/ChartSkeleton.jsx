import { useEffect, useRef } from 'react'

const styles = {
  wrapper: {
    position: 'absolute',
    inset: 0,
    background: '#141417',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    padding: '12px 12px 28px',
    gap: '3px',
    overflow: 'hidden',
  },
  bar: {
    borderRadius: '2px',
    flexShrink: 0,
  },
}

// Deterministic random-ish heights for skeleton bars
const HEIGHTS = [
  30, 55, 42, 68, 45, 38, 72, 60, 50, 35,
  80, 65, 48, 90, 70, 55, 40, 75, 58, 44,
  62, 85, 52, 38, 68, 78, 46, 60, 50, 35,
]

export default function ChartSkeleton() {
  const barsRef = useRef(null)

  // Pulse animation via JS (avoids needing @keyframes in a separate CSS file)
  useEffect(() => {
    const el = barsRef.current
    if (!el) return
    let frame
    let start = null

    function animate(ts) {
      if (!start) start = ts
      const t = (ts - start) / 1200   // full cycle = 1.2s
      const opacity = 0.08 + 0.07 * Math.sin(t * Math.PI * 2)
      el.style.opacity = opacity
      frame = requestAnimationFrame(animate)
    }

    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <div style={styles.wrapper}>
      <div
        ref={barsRef}
        style={{ display: 'flex', alignItems: 'flex-end', gap: '3px', height: '100%' }}
      >
        {HEIGHTS.map((h, i) => (
          <div
            key={i}
            style={{
              ...styles.bar,
              flex: 1,
              height: `${h}%`,
              background: '#8e8ea0',
            }}
          />
        ))}
      </div>
    </div>
  )
}
