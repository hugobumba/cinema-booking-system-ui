import { describe, expect, it } from 'vitest'
import { getDefaultRouteByRole } from './getDefaultRouteByRole'

describe('getDefaultRouteByRole', () => {
  it('maps ADMIN to movies catalog', () => {
    expect(getDefaultRouteByRole('ADMIN')).toBe('/movies')
  })

  it('maps CUSTOMER to movies catalog', () => {
    expect(getDefaultRouteByRole('CUSTOMER')).toBe('/movies')
  })
})

