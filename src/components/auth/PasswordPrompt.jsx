import { useRef, useState, useEffect } from 'react'
import { useConfig } from '../../context/ConfigContext'

export default function PasswordPrompt() {
  const { loading, configError, authenticate } = useConfig()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (loading) inputRef.current?.focus()
  }, [loading])

  if (!loading) return null

  function handleSubmit(e) {
    e.preventDefault()
    if (authenticate(password)) {
      setPassword('')
      setError('')
    } else {
      setError('Invalid password')
      setPassword('')
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
      }}
    >
      <div
        style={{
          background: '#1c1c21',
          border: '1px solid #2e2e38',
          borderRadius: '8px',
          padding: '32px 40px',
          maxWidth: '320px',
          width: '100%',
          boxShadow: '0 16px 48px rgba(0,0,0,0.8)',
        }}
      >
        <h2
          style={{
            color: '#e8e8ed',
            fontSize: '18px',
            fontWeight: 600,
            marginBottom: '8px',
            letterSpacing: '0.02em',
          }}
        >
          HyperliquidMonitor
        </h2>
        <p
          style={{
            color: configError ? '#d9534f' : '#5a5a6e',
            fontSize: '12px',
            marginBottom: '20px',
          }}
        >
          {configError ? `Config failed to load: ${configError}` : 'Password protected'}
        </p>

        {configError ? (
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              display: 'block',
              width: '100%',
              padding: '10px',
              background: '#26a69a',
              border: 'none',
              borderRadius: '4px',
              color: '#1c1c21',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        ) : (
        <form onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => {
              setPassword(e.target.value)
              setError('')
            }}
            style={{
              display: 'block',
              width: '100%',
              padding: '10px 12px',
              background: '#26262d',
              border: error ? '1px solid #d9534f' : '1px solid #2e2e38',
              borderRadius: '4px',
              color: '#e8e8ed',
              fontSize: '12px',
              marginBottom: '12px',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          {error && (
            <div
              style={{
                color: '#d9534f',
                fontSize: '11px',
                marginBottom: '12px',
              }}
            >
              {error}
            </div>
          )}
          <button
            type="submit"
            style={{
              display: 'block',
              width: '100%',
              padding: '10px',
              background: '#26a69a',
              border: 'none',
              borderRadius: '4px',
              color: '#1c1c21',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              letterSpacing: '0.02em',
            }}
          >
            Unlock
          </button>
        </form>
        )}
      </div>
    </div>
  )
}
