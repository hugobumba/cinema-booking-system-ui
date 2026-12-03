import type { components } from '../../../shared/api/generated/openapi'

export type AuthResponse = components['schemas']['AuthResponseDTO']
export type LoginRequest = components['schemas']['LoginRequestDTO']
export type RegisterRequest = components['schemas']['RegisterRequestDTO']
export type UserRole = NonNullable<AuthResponse['role']>

export type AuthSession = {
  userId: number
  email: string
  role: UserRole
  tokenType: string
  accessToken: string
}

