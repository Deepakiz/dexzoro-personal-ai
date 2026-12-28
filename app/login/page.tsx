'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { friendlyAuthError, loginNotice, normalizeEmail, pasteIntoValue, safeNextPath, validateLogin, type LoginErrors, type LoginFields } from '../../lib/auth'
import PasswordField from '../_components/PasswordField'

export default function Login() {
  const [fields, setFields] = useState<LoginFields>({ email: '', password: '' })
  const [touched, setTouched] = useState<Partial<Record<keyof LoginFields, boolean>>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [next, setNext] = useState('/dashboard')
  const [hideSignal, setHideSignal] = useState(0)

  const errors: LoginErrors = validateLogin(fields)
  const shownError = (key: keyof LoginFields) => (touched[key] ? errors[key] : undefined)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const target = safeNextPath(params.get('next'))
    setNext(target)
    setNotice(loginNotice(params.get('notice')))
    supabase?.auth.getSession().then(({ data }) => {
      if (data.session) window.location.replace(target)
    })
  }, [])

  function update(key: keyof LoginFields, value: string) {
    setFields((f) => ({ ...f, [key]: value }))
    setError('') // clear stale error on edit
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    setError('')
    setTouched({ email: true, password: true })
    if (Object.keys(errors).length > 0) return
    if (!supabase) {
      setError('Login is not configured yet.')
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: normalizeEmail(fields.email),
        password: fields.password,
      })
      if (error) {
        // Never keep a failed password in the form.
        setFields((f) => ({ ...f, password: '' }))
        setHideSignal((s) => s + 1)
        setTouched((t) => ({ ...t, password: false }))
        setError(friendlyAuthError(error.message))
        return
      }
      window.location.replace(next)
    } catch {
      setFields((f) => ({ ...f, password: '' }))
      setHideSignal((s) => s + 1)
      setTouched((t) => ({ ...t, password: false }))
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form
        onSubmit={submit}
        noValidate
        style={{ width: '100%', maxWidth: 430, background: '#fff', borderTop: '6px solid #22d3ee', borderRadius: 22, padding: 28, boxShadow: '0 20px 60px rgba(10,35,66,.14)' }}
      >
        <a href="/" style={{ color: '#0891b2', fontWeight: 800, textDecoration: 'none' }}>
          <img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{ width: 34, height: 38, objectFit: 'contain', verticalAlign: 'middle', marginRight: 8 }} />
          Dexzy AI
        </a>
        <h1>Login</h1>
        {notice && (
          <p role="status" style={{ background: '#ecfeff', color: '#155e75', padding: 12, borderRadius: 10 }}>
            {notice}
          </p>
        )}

        <div style={{ margin: '0 0 16px' }}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            required
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={fields.email}
            onChange={(e) => update('email', e.target.value)}
            onPaste={(e) => { const text = e.clipboardData.getData('text'); if (text !== text.trim() || /[\r\n]/.test(text)) { e.preventDefault(); update('email', pasteIntoValue(fields.email, text, e.currentTarget.selectionStart, e.currentTarget.selectionEnd)) } }}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={shownError('email') ? true : undefined}
            aria-describedby={shownError('email') ? 'login-email-error' : undefined}
            style={{
              display: 'block',
              width: '100%',
              boxSizing: 'border-box',
              padding: 14,
              margin: '8px 0 0',
              border: `1px solid ${shownError('email') ? '#e11d48' : '#cbd5e1'}`,
              borderRadius: 12,
            }}
          />
          {shownError('email') && (
            <p id="login-email-error" role="alert" style={{ margin: '6px 0 0', fontSize: 14, color: '#9f1239' }}>
              {shownError('email')}
            </p>
          )}
        </div>

        <PasswordField
          id="login-password"
          label="Password"
          value={fields.password}
          onChange={(v) => update('password', v)}
          onBlur={() => setTouched((t) => ({ ...t, password: true }))}
          autoComplete="current-password"
          error={shownError('password')}
          hideSignal={hideSignal}
        />

        {error && (
          <p role="alert" style={{ background: '#fff1f2', color: '#9f1239', padding: 12, borderRadius: 10 }}>
            {error}
          </p>
        )}
        <button
          disabled={loading}
          style={{ width: '100%', background: '#0a2342', color: '#fff', padding: 14, border: 0, borderRadius: 12, fontWeight: 800 }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <p>
          <a href="/forgot-password">Forgot password?</a>
        </p>
        <p>
          New user? <a href="/signup">Create account</a>
        </p>
      </form>
    </main>
  )
}
