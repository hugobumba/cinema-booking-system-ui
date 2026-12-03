import type { UserRole } from '../types/authTypes'

export function getDefaultRouteByRole(role: UserRole): string {
  if (role === 'ADMIN') {
    return '/admin'
  }

  return '/customer'
}

