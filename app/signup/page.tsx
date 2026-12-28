'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { friendlyAuthError, loginUrl, normalizeEmail, pasteIntoValue, validateSignup, PASSWORD_MIN_LENGTH, type SignupErrors, type SignupFields } from '../../lib/auth'
import PasswordField from '../_components/PasswordField'

const inputStyle = (invalid: boolean): React.CSSProperties => ({
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: 14,
  margin: '8px 0 0',
  border: `1px solid ${invalid ? '#e11d48' : '#cbd5e1'}`,
  borderRadius: 12,
})

export default function Signup() {
  const [fields, setFields] = useState<SignupFields>({ name: '', email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState<Partial<Record<keyof SignupFields, boolean>>>({})
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [wait, setWait] = useState(0)
  const [exists, setExists] = useState(false)

  const errors: SignupErrors = validateSignup(fields)
  const shownError = (key: keyof SignupFields) => (touched[key] ? errors[key] : undefined)

  useEffect(() => {
    if (wait <= 0) return
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000)
    return () => clearInterval(t)
  }, [wait > 0])

  // Clear the stale "wait X seconds" message once the cooldown ends.
  useEffect(() => {
    if (wait === 0) setError((e) => (e.startsWith('Please wait') ? '' : e))
  }, [wait])

  function update(key: keyof SignupFields, value: string) {
    setFields((f) => ({ ...f, [key]: value }))
    // Any edit makes the old result message stale — clear it.
    setError('')
    setDone('')
    setExists(false)
  }

  function blur(key: keyof SignupFields) {
    setTouched((t) => ({ ...t, [key]: true }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (loading || wait > 0) return
    setError('')
    setDone('')
    setExists(false)
    setTouched({ name: true, email: true, password: true, confirm: true })
    if (Object.keys(errors).length > 0) return
    if (!supabase) {
      setError('Signup is not configured yet.')
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signUp({
        email: normalizeEmail(fields.email),
        password: fields.password,
        options: {
          data: { full_name: fields.name.trim() },
          emailRedirectTo: window.location.origin + loginUrl('account-created'),
        },
      })
      if (error) {
        const m = error.message.match(/after (\d+) seconds/i)
        if (m) {
          const sec = Number(m[1])
          setWait(sec)
          setExists(true)
          setError(
            `Please wait ${sec} seconds before trying again. Your account may already be created, so tap Go to Login below and login with the same email and password. Do not tap Sign up again and again.`,
          )
        } else if (/already registered|already exists/i.test(error.message)) {
          setExists(true)
          setError('This email already has an account. Do not create account again. Tap Go to Login below and login with the same email and password.')
        } else {
          setError(friendlyAuthError(error.message))
        }
        return
      }
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setExists(true)
        setError('This email already has an account. Do not create account again. Tap Go to Login below and login with the same email and password.')
        return
      }
      if (data.session) {
        window.location.replace('/dashboard')
        return
      }
      setExists(true)
      setDone('Account created. Tap Go to Login below and login with the same email and password.')
    } catch {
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
        <h1>Create account</h1>

        <div style={{ margin: '0 0 16px' }}>
          <label htmlFor="signup-name">Name</label>
          <input
            id="signup-name"
            required
            autoComplete="name"
            value={fields.name}
            onChange={(e) => update('name', e.target.value)}
            onBlur={() => blur('name')}
            aria-invalid={shownError('name') ? true : undefined}
            aria-describedby={shownError('name') ? 'signup-name-error' : undefined}
            style={inputStyle(!!shownError('name'))}
          />
          {shownError('name') && (
            <p id="signup-name-error" role="alert" style={{ margin: '6px 0 0', fontSize: 14, color: '#9f1239' }}>
              {shownError('name')}
            </p>
          )}
        </div>

        <div style={{ margin: '0 0 16px' }}>
          <label htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            required
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={fields.email}
            onChange={(e) => update('email', e.target.value)}
            onBlur={() => blur('email')}
            aria-invalid={shownError('email') ? true : undefined}
            aria-describedby={shownError('email') ? 'signup-email-error' : undefined}
            style={inputStyle(!!shownError('email'))}
          />
          {shownError('email') && (
            <p id="signup-email-error" role="alert" style={{ margin: '6px 0 0', fontSize: 14, color: '#9f1239' }}>
              {shownError('email')}
            </p>
          )}
        </div>

        <PasswordField
          id="signup-password"
          label="Password"
          value={fields.password}
          onChange={(v) => update('password', v)}
          onBlur={() => blur('password')}
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={shownError('password')}
        />
        <PasswordField
          id="signup-confirm"
          label="Confirm password"
          value={fields.confirm}
          onChange={(v) => update('confirm', v)}
          onBlur={() => blur('confirm')}
          autoComplete="new-password"
          error={shownError('confirm')}
        />

        {error && (
          <p role="alert" style={{ background: '#fff1f2', color: '#9f1239', padding: 12, borderRadius: 10 }}>
            {error}
          </p>
        )}
        {done && (
          <p role="status" style={{ background: '#ecfeff', color: '#155e75', padding: 12, borderRadius: 10 }}>
            {done}
          </p>
        )}
        {exists && (
          <a
            href={loginUrl(done ? 'account-created' : undefined)}
            style={{ display: 'block', textAlign: 'center', background: '#0891b2', color: '#fff', padding: 14, borderRadius: 12, fontWeight: 800, textDecoration: 'none', margin: '0 0 16px' }}
          >
            Go to Login
          </a>
        )}
        <button
          disabled={loading || wait > 0}
          style={{ width: '100%', background: '#0a2342', color: '#fff', padding: 14, border: 0, borderRadius: 12, fontWeight: 800 }}
        >
          {loading ? 'Creating...' : wait > 0 ? `Wait ${wait}s` : 'Sign up'}
        </button>
        <p>
          Already have an account? <a href={loginUrl()}>Login</a>
        </p>
      </form>
    </main>
  )
}
