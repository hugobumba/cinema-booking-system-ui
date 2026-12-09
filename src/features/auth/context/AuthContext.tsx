import { useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { loginRequest, registerRequest } from '../api/authApi'
import { clearAuthSession, loadAuthSession, saveAuthSession } from '../storage/authStorage'
import type { AuthResponse, AuthSession, LoginRequest, RegisterRequest } from '../types/authTypes'
import { configureHttpClientAuth } from '../../../shared/api/httpClient'
import { authContext, type AuthContextValue } from './authContextValue'

function toAuthSession(response: AuthResponse): AuthSession {
  if (!response.accessToken || !response.role || !response.tokenType || !response.email || !response.userId) {
    throw new Error('Invalid authentication response from API')
  }

  return {
    accessToken: response.accessToken,
    role: response.role,
    tokenType: response.tokenType,
    email: response.email,
    userId: response.userId,
  }
}

export function shouldLogoutAfterUnauthorized(tokenUsed: string | null, currentSession: AuthSession | null) {
  if (!currentSession || !tokenUsed) {
    return false
  }

  return tokenUsed === currentSession.accessToken
}

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<AuthSession | null>(() => loadAuthSession())

  const applySession = useCallback((nextSession: AuthSession) => {
    setSession(nextSession)
    saveAuthSession(nextSession)
  }, [])

  const logout = useCallback(() => {
    setSession(null)
    clearAuthSession()
    queryClient.clear()
  }, [queryClient])

  const login = useCallback(
    async (payload: LoginRequest) => {
      const response = await loginRequest(payload)
      const nextSession = toAuthSession(response)
      applySession(nextSession)
      return nextSession
    },
    [applySession],
  )

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const response = await registerRequest(payload)
      const nextSession = toAuthSession(response)
      applySession(nextSession)
      return nextSession
    },
    [applySession],
  )

  useEffect(() => {
    configureHttpClientAuth({
      resolveToken: () => session?.accessToken ?? null,
      onUnauthorized: (tokenUsed) => {
        setSession((currentSession) => {
          if (shouldLogoutAfterUnauthorized(tokenUsed, currentSession)) {
            clearAuthSession()
            queryClient.clear()
            return null
          }
          return currentSession
        })
      },
    })
  }, [queryClient, session?.accessToken])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isAuthenticated: session !== null,
      login,
      register,
      logout,
    }),
    [login, logout, register, session],
  )

  return <authContext.Provider value={value}>{children}</authContext.Provider>
}



