import type { UserRole } from '../types/authTypes'

export function getDefaultRouteByRole(role: UserRole): string {
  if (role === 'ADMIN' || role === 'CUSTOMER') {
    return '/movies'
  }

  return '/'
}

