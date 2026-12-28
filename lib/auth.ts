export const PASSWORD_MIN_LENGTH = 8

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export type SignupFields = { name: string; email: string; password: string; confirm: string }
export type SignupErrors = Partial<Record<keyof SignupFields, string>>
export type LoginFields = { email: string; password: string }
export type LoginErrors = Partial<Record<keyof LoginFields, string>>

export function validateSignup(fields: SignupFields): SignupErrors {
  const errors: SignupErrors = {}
  if (!fields.name.trim()) errors.name = 'Please enter your name.'
  if (!fields.email.trim()) errors.email = 'Please enter your email.'
  else if (!EMAIL_RE.test(fields.email.trim())) errors.email = 'Please enter a valid email, like name@example.com.'
  if (!fields.password) errors.password = 'Please enter a password.'
  else if (fields.password.length < PASSWORD_MIN_LENGTH)
    errors.password = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  if (!fields.confirm) errors.confirm = 'Please enter the password again.'
  else if (fields.password && fields.confirm !== fields.password)
    errors.confirm = 'Passwords do not match.'
  return errors
}

export function validateLogin(fields: LoginFields): LoginErrors {
  const errors: LoginErrors = {}
  if (!fields.email.trim()) errors.email = 'Please enter your email.'
  else if (!EMAIL_RE.test(fields.email.trim())) errors.email = 'Please enter a valid email, like name@example.com.'
  if (!fields.password) errors.password = 'Please enter your password.'
  return errors
}

/** Only allow internal paths, never external or auth-loop redirects. */
export function safeNextPath(value: string | null | undefined): string {
  if (!value) return '/dashboard'
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/dashboard'
  const path = value.split(/[?#]/)[0]
  if (path === '/login' || path === '/signup') return '/dashboard'
  return value
}

const LOGIN_NOTICES: Record<string, string> = {
  'account-created': 'Account created. Login with the same email and password to open your dashboard.',
  'login-required': 'Please login to open your dashboard.',
  'logged-out': 'You have been logged out.',
  'password-reset': 'Password updated. Login with your new password.',
}

/** Whitelisted notices only — never reflect arbitrary query text. */
export function loginNotice(value: string | null | undefined): string {
  return value ? LOGIN_NOTICES[value] || '' : ''
}

export function loginUrl(notice?: string, next = '/dashboard'): string {
  const params = new URLSearchParams()
  if (notice) params.set('notice', notice)
  params.set('next', safeNextPath(next))
  return `/login?${params.toString()}`
}

/** Emails are case-insensitive here; always send the same form to Supabase. */
export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

/**
 * Pasted passwords often carry a trailing space/newline from notes or mail,
 * which makes a correct password look "wrong". Clean only the pasted text's
 * outer whitespace; typed passwords are left exactly as entered.
 */
export function cleanPastedText(text: string): string {
  return text.replace(/[\r\n]+/g, '').trim()
}

/** Insert cleaned pasted text at the cursor instead of blocking paste. */
export function pasteIntoValue(current: string, pasted: string, start: number | null, end: number | null): string {
  const clean = cleanPastedText(pasted)
  const s = start ?? current.length
  const e = end ?? s
  return current.slice(0, s) + clean + current.slice(e)
}

/** Map raw Supabase auth errors to simple, actionable messages. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials'))
    return 'Email or password is wrong. Check the email, tap Show to check the password, or use Forgot password. If you never created an account, tap Create account first.'
  if (m.includes('email not confirmed'))
    return 'This account email is not confirmed yet. Check inbox and spam for the confirmation mail, or use Forgot password.'
  if (m.includes('already registered') || m.includes('already exists'))
    return 'This email already has an account. Do not create account again. Go to Login with the same email and password.'
  if (m.includes('same password') || m.includes('different from the old'))
    return 'New password must be different from the old password.'
  if (m.includes('weak password') || m.includes('password should be'))
    return `Password is too weak. Use at least ${PASSWORD_MIN_LENGTH} characters with letters and numbers.`
  if (m.includes('otp_expired') || m.includes('token has expired') || m.includes('link is invalid') || m.includes('expired'))
    return 'This link is expired or already used. Request a new link and open only the latest email link, in the same browser.'
  if (m.includes('rate limit') || m.includes('too many'))
    return 'Too many tries. Please wait a few minutes and try again. Do not request many reset links — only the latest link works.'
  if (m.includes('network') || m.includes('fetch'))
    return 'Network error. Please check your connection and try again.'
  return message
}

/** Read Supabase error params from a reset/confirm link (#error=... or ?error=...). */
export function authLinkError(search: string, hash: string): string {
  const fromSearch = new URLSearchParams(search)
  const fromHash = new URLSearchParams(hash.replace(/^#/, ''))
  const code = fromHash.get('error_code') || fromSearch.get('error_code') || ''
  const desc = fromHash.get('error_description') || fromSearch.get('error_description') || ''
  if (!code && !desc && !fromHash.get('error') && !fromSearch.get('error')) return ''
  return friendlyAuthError(`${code} ${desc}`.trim() || 'expired')
}
