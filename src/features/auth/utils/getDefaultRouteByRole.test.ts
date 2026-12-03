import { describe, expect, it } from 'vitest'
import { getDefaultRouteByRole } from './getDefaultRouteByRole'

describe('getDefaultRouteByRole', () => {
  it('maps ADMIN to admin dashboard', () => {
    expect(getDefaultRouteByRole('ADMIN')).toBe('/admin')
  })

  it('maps CUSTOMER to customer dashboard', () => {
    expect(getDefaultRouteByRole('CUSTOMER')).toBe('/customer')
  })
})

