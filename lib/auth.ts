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
