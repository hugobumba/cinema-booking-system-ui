import { describe, expect, it } from 'vitest'
import { loginSchema, registerSchema } from './authSchemas'

describe('authSchemas', () => {
  it('accepts seed-like email without TLD', () => {
    const result = loginSchema.safeParse({
      email: 'admin@mail',
      password: '123',
    })

    expect(result.success).toBe(true)
  })

  it('accepts valid login payload', () => {
    const result = loginSchema.safeParse({
      email: 'user@example.com',
      password: 'secret',
    })

    expect(result.success).toBe(true)
  })

  it('rejects invalid login email', () => {
    const result = loginSchema.safeParse({
      email: 'invalid-email',
      password: 'secret',
    })

    expect(result.success).toBe(false)
  })

  it('rejects short registration password', () => {
    const result = registerSchema.safeParse({
      name: 'User',
      email: 'user@example.com',
      password: '123',
    })

    expect(result.success).toBe(false)
  })

  it('rejects blank-space login password', () => {
    const result = loginSchema.safeParse({
      email: 'admin@mail',
      password: '   ',
    })

    expect(result.success).toBe(false)
  })
})

