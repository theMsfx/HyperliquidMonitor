import { useState } from 'react'

/**
 * useState backed by localStorage.
 * Falls back to initialValue if nothing is stored or JSON.parse fails.
 */
export function useLocalStorage(key, initialValue) {
  const [stored, setStored] = useState(() => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : initialValue
    } catch {
      return initialValue
    }
  })

  function setValue(value) {
    const next = typeof value === 'function' ? value(stored) : value
    setStored(next)
    try {
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // localStorage unavailable (e.g. private mode quota exceeded) — ignore
    }
  }

  return [stored, setValue]
}
