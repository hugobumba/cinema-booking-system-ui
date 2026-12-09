import type { AuthSession } from '../types/authTypes'

export function shouldLogoutAfterUnauthorized(
  tokenUsed: string | null,
  currentSession: AuthSession | null,
) {
  if (!currentSession || !tokenUsed) {
    return false
  }

  return tokenUsed === currentSession.accessToken
}
