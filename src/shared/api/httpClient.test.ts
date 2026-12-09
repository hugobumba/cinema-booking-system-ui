import { describe, expect, it } from 'vitest'
import { isAuthEndpointUrl, shouldHandleUnauthorized } from './httpClient'

describe('isAuthEndpointUrl', () => {
  it('returns true for login endpoint', () => {
    expect(isAuthEndpointUrl('/api/auth/login')).toBe(true)
  })

  it('returns true for register endpoint', () => {
    expect(isAuthEndpointUrl('/api/auth/register')).toBe(true)
  })

  it('returns false for protected endpoints', () => {
    expect(isAuthEndpointUrl('/api/movies')).toBe(false)
    expect(isAuthEndpointUrl('/api/reservations')).toBe(false)
  })
})

describe('shouldHandleUnauthorized', () => {
  it('ignores 401 responses for auth endpoints', () => {
    expect(shouldHandleUnauthorized(401, '/api/auth/login', null, 'token-a')).toBe(false)
    expect(shouldHandleUnauthorized(401, '/api/auth/register', null, 'token-a')).toBe(false)
  })

  it('handles 401 for protected endpoint when token matches current session', () => {
    expect(shouldHandleUnauthorized(401, '/api/movies', 'token-a', 'token-a')).toBe(true)
  })

  it('ignores 401 for protected endpoint when request had no token', () => {
    expect(shouldHandleUnauthorized(401, '/api/movies', null, 'token-a')).toBe(false)
  })

  it('ignores delayed 401 from previous token', () => {
    expect(shouldHandleUnauthorized(401, '/api/movies', 'token-old', 'token-new')).toBe(false)
  })
})

