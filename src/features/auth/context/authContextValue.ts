import { createContext } from 'react'
import type { AuthSession, LoginRequest, RegisterRequest } from '../types/authTypes'

export type AuthContextValue = {
  session: AuthSession | null
  isAuthenticated: boolean
  login: (payload: LoginRequest) => Promise<AuthSession>
  register: (payload: RegisterRequest) => Promise<AuthSession>
  logout: () => void
}

export const authContext = createContext<AuthContextValue | null>(null)

