import { beforeEach, describe, expect, it } from 'vitest'
import { clearAuthSession, loadAuthSession, saveAuthSession } from './authStorage'
import type { AuthSession } from '../types/authTypes'

const memoryStorage = (() => {
  let state: Record<string, string> = {}

  return {
    clear() {
      state = {}
    },
    getItem(key: string) {
      return state[key] ?? null
    },
    key(index: number) {
      return Object.keys(state)[index] ?? null
    },
    removeItem(key: string) {
      delete state[key]
    },
    setItem(key: string, value: string) {
      state[key] = value
    },
    get length() {
      return Object.keys(state).length
    },
  }
})()

Object.defineProperty(globalThis, 'localStorage', {
  value: memoryStorage,
})

describe('authStorage', () => {
  const validSession: AuthSession = {
    userId: 1,
    email: 'user@example.com',
    role: 'CUSTOMER',
    tokenType: 'Bearer',
    accessToken: 'token-123',
  }

  beforeEach(() => {
    localStorage.clear()
  })

  it('saves and loads a valid session', () => {
    saveAuthSession(validSession)
    expect(loadAuthSession()).toEqual(validSession)
  })

  it('returns null for invalid payload in storage', () => {
    localStorage.setItem(
      'cbs.auth.session',
      JSON.stringify({ email: 'missing-fields@example.com' }),
    )
    expect(loadAuthSession()).toBeNull()
  })

  it('clears session from storage', () => {
    saveAuthSession(validSession)
    clearAuthSession()
    expect(loadAuthSession()).toBeNull()
  })
})
