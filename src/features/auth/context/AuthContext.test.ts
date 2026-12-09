import { describe, expect, it } from 'vitest'
import { shouldLogoutAfterUnauthorized } from './shouldLogoutAfterUnauthorized'
import type { AuthSession } from '../types/authTypes'

describe('shouldLogoutAfterUnauthorized', () => {
  const session: AuthSession = {
    accessToken: 'token-new',
    email: 'customer@mail.com',
    role: 'CUSTOMER',
    tokenType: 'Bearer',
    userId: 7,
  }

  it('ignores unauthorized callbacks when request did not carry a token', () => {
    expect(shouldLogoutAfterUnauthorized(null, session)).toBe(false)
  })

  it('ignores unauthorized callbacks from a previous token', () => {
    expect(shouldLogoutAfterUnauthorized('token-old', session)).toBe(false)
  })

  it('logs out when unauthorized callback token matches current session token', () => {
    expect(shouldLogoutAfterUnauthorized('token-new', session)).toBe(true)
  })
})

