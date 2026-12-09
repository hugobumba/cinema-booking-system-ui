import type { AuthSession } from '../types/authTypes'

const AUTH_SESSION_STORAGE_KEY = 'cbs.auth.session'

export function loadAuthSession(): AuthSession | null {
  const rawSession = localStorage.getItem(AUTH_SESSION_STORAGE_KEY)

  if (!rawSession) {
    return null
  }

  try {
    const parsed = JSON.parse(rawSession) as AuthSession
    if (
      !parsed.accessToken ||
      !parsed.role ||
      !parsed.email ||
      !parsed.tokenType ||
      !parsed.userId
    ) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveAuthSession(session: AuthSession) {
  localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function clearAuthSession() {
  localStorage.removeItem(AUTH_SESSION_STORAGE_KEY)
}
