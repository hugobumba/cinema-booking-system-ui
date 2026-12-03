import { describe, expect, it } from 'vitest'
import { isAuthEndpointUrl } from './httpClient'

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

