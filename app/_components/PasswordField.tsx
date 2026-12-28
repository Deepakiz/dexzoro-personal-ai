'use client'
import { useState } from 'react'
import { pasteIntoValue } from '../../lib/auth'

type Props = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  autoComplete: string
  hint?: string
  error?: string
  /** Bump to force the field back to hidden (e.g. after a failed login). */
  hideSignal?: number
}

export default function PasswordField({ id, label, value, onChange, onBlur, autoComplete, hint, error, hideSignal = 0 }: Props) {
  const [show, setShow] = useState(false)
  const [seenHideSignal, setSeenHideSignal] = useState(hideSignal)
  if (hideSignal !== seenHideSignal) {
    setSeenHideSignal(hideSignal)
    setShow(false)
  }
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div style={{ margin: '0 0 16px' }}>
      <label htmlFor={id}>{label}</label>
      <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
        <input
          id={id}
          required
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            // Allow paste, but strip stray spaces/newlines copied with the password.
            const text = e.clipboardData.getData('text')
            if (text !== text.trim() || /[\r\n]/.test(text)) {
              e.preventDefault()
              onChange(pasteIntoValue(value, text, e.currentTarget.selectionStart, e.currentTarget.selectionEnd))
            }
          }}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          style={{
            flex: 1,
            minWidth: 0,
            padding: 14,
            border: `1px solid ${error ? '#e11d48' : '#cbd5e1'}`,
            borderRadius: 12,
            userSelect: 'text',
            WebkitUserSelect: 'text',
          }}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={`${show ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={show}
          style={{
            padding: '0 14px',
            border: '1px solid #0891b2',
            background: '#fff',
            color: '#0891b2',
            borderRadius: 12,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      {hint && !error && (
        <p id={`${id}-hint`} style={{ margin: '6px 0 0', fontSize: 13, color: '#64748b' }}>
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" style={{ margin: '6px 0 0', fontSize: 14, color: '#9f1239' }}>
          {error}
        </p>
      )}
    </div>
  )
}
