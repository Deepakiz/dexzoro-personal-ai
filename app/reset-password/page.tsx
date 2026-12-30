'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { authLinkError, friendlyAuthError, loginUrl, PASSWORD_MIN_LENGTH } from '../../lib/auth'
import PasswordField from '../_components/PasswordField'

export default function ResetPassword() {
  const [ready, setReady] = useState(false)
  const [checking, setChecking] = useState(true)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  useEffect(() => {
    if (!supabase) {
      setChecking(false)
      setError('Password reset is not configured yet.')
      return
    }
    let active = true
    // Supabase puts error details in the link itself when it is expired/used.
    const linkError = authLinkError(window.location.search, window.location.hash)
    if (linkError) {
      setChecking(false)
      setError(linkError)
      return
    }
    const earlyParams = new URLSearchParams(window.location.search)
    const hasToken = earlyParams.has('token_hash') || earlyParams.has('code') || window.location.hash.includes('access_token')
    if (!hasToken) {
      // No reset token at all: show expired immediately, do not wait 15s.
      supabase.auth.getSession().then(({ data }) => {
        if (!data.session) {
          setChecking(false)
          setError('This reset link is expired, already used, or opened in a different browser. Request a new link and open only the latest email link in this same browser.')
        }
      })
    }
    const markReady = () => {
      if (!active) return
      setReady(true)
      setChecking(false)
      setError('')
    }
    // A session can arrive late on slow mobile / in-app mail browsers.
    // Never lock the page as "expired" before it has a fair chance:
    // keep listening, and only give up after 15 seconds with no session.
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) markReady()
    })
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) markReady()
    })
    // Support links that carry ?token_hash=...&type=recovery or ?code=...
    const params = new URLSearchParams(window.location.search)
    const tokenHash = params.get('token_hash')
    const code = params.get('code')
    if (tokenHash) {
      supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' }).then(({ data, error }) => {
        if (data.session) markReady()
        else if (active && error) {
          setChecking(false)
          setError(friendlyAuthError(error.message))
        }
      })
    } else if (code) {
      supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        if (data.session) markReady()
        else if (active && error) {
          setChecking(false)
          setError(friendlyAuthError(error.message))
        }
      })
    }
    const timer = setTimeout(() => {
      if (!active) return
      setChecking(false)
      setReady((r) => {
        if (!r) {
          setError(
            'This reset link is expired, already used, or opened in a different browser. Request a new link and open only the latest email link in this same browser.',
          )
        }
        return r
      })
    }, 15000)
    return () => {
      active = false
      clearTimeout(timer)
      listener.subscription.unsubscribe()
    }
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (loading || !ready) return
    setError('')
    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    if (!supabase) return
    setLoading(true)
    try {
      const { data } = await supabase.auth.getSession()
      if (!data.session) {
        setReady(false)
        setError('Your reset session ended. Request a new reset link and try again.')
        return
      }
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        setError(friendlyAuthError(error.message))
        return
      }
      setDone('Password updated. Login with your new password.')
      await supabase.auth.signOut()
      setTimeout(() => window.location.replace(loginUrl('password-reset')), 900)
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
        <h1>Set new password</h1>
        {checking && !ready && (
          <p role="status" style={{ background: '#ecfeff', color: '#155e75', padding: 12, borderRadius: 10 }}>
            Checking your reset link... please wait.
          </p>
        )}
        <PasswordField
          id="reset-password"
          label="New password"
          value={password}
          onChange={(v) => {
            setPassword(v)
            setError('')
          }}
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
        />
        <PasswordField
          id="reset-confirm"
          label="Confirm password"
          value={confirm}
          onChange={(v) => {
            setConfirm(v)
            setError('')
          }}
          autoComplete="new-password"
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
        <button
          disabled={!ready || loading}
          style={{ width: '100%', background: '#0a2342', color: '#fff', padding: 14, border: 0, borderRadius: 12, fontWeight: 800 }}
        >
          {loading ? 'Updating...' : checking && !ready ? 'Checking link...' : 'Update password'}
        </button>
        <p>
          <a href="/forgot-password">Request a new reset link</a>
        </p>
      </form>
    </main>
  )
}
