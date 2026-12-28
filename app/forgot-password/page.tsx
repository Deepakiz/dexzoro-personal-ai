'use client'
import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { friendlyAuthError, normalizeEmail, pasteIntoValue } from '../../lib/auth'

export default function Forgot() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [wait, setWait] = useState(0)
  useEffect(() => {
    if (wait <= 0) return
    const t = setInterval(() => setWait((w) => Math.max(0, w - 1)), 1000)
    return () => clearInterval(t)
  }, [wait > 0])
  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (loading || wait > 0) return
    setError(''); setDone('')
    const clean = normalizeEmail(email)
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) { setError('Please enter a valid email, like name@example.com.'); return }
    if (!supabase) { setError('Password reset is not configured yet.'); return }
    setLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(clean, { redirectTo: window.location.origin + '/reset-password' })
      if (error) {
        const m = error.message.match(/after (\d+) seconds/i)
        if (m) { const sec = Number(m[1]); setWait(sec); setError(`Please wait ${sec} seconds before requesting another reset link. Check inbox and spam — open only the latest link.`) }
        else setError(friendlyAuthError(error.message))
        return
      }
      setWait(60)
      setDone('If this email has an account, a password reset link has been sent. Check inbox and spam. Open only the latest link, in this same browser. Old links stop working when you request a new one.')
    } catch { setError('Network error. Please check your connection and try again.') }
    finally { setLoading(false) }
  }
  return (
    <main style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: 20 }}>
      <form onSubmit={submit} noValidate style={{ width: '100%', maxWidth: 430, background: '#fff', borderTop: '6px solid #22d3ee', borderRadius: 22, padding: 28, boxShadow: '0 20px 60px rgba(10,35,66,.14)' }}>
        <a href="/" style={{ color: '#0891b2', fontWeight: 800, textDecoration: 'none' }}>
          <img src="/dexzoro-mark.webp" alt="DEXZORO Technologies logo" style={{ width: 34, height: 38, objectFit: 'contain', verticalAlign: 'middle', marginRight: 8 }} />Dexzy AI
        </a>
        <h1>Reset password</h1>
        <label htmlFor="forgot-email">Email</label>
        <input id="forgot-email" required type="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError(''); setDone('') }}
          onPaste={(e) => { const text = e.clipboardData.getData('text'); if (text !== text.trim() || /[\r\n]/.test(text)) { e.preventDefault(); setEmail(pasteIntoValue(email, text, e.currentTarget.selectionStart, e.currentTarget.selectionEnd)) } }}
          style={{ display: 'block', width: '100%', boxSizing: 'border-box', padding: 14, margin: '8px 0 16px', border: '1px solid #cbd5e1', borderRadius: 12, userSelect: 'text', WebkitUserSelect: 'text' }} />
        {error && <p role="alert" style={{ background: '#fff1f2', color: '#9f1239', padding: 12, borderRadius: 10 }}>{error}</p>}
        {done && <p role="status" style={{ background: '#ecfeff', color: '#155e75', padding: 12, borderRadius: 10 }}>{done}</p>}
        <button disabled={loading || wait > 0} style={{ width: '100%', background: '#0a2342', color: '#fff', padding: 14, border: 0, borderRadius: 12, fontWeight: 800 }}>
          {loading ? 'Sending...' : wait > 0 ? `Wait ${wait}s` : 'Send reset link'}
        </button>
        <p><a href="/login">Back to login</a></p>
      </form>
    </main>
  )
}
