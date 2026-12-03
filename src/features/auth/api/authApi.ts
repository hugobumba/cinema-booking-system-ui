import type { components } from '../../../shared/api/generated/openapi'
import { httpClient } from '../../../shared/api/httpClient'

type AuthResponse = components['schemas']['AuthResponseDTO']
type LoginRequest = components['schemas']['LoginRequestDTO']
type RegisterRequest = components['schemas']['RegisterRequestDTO']

export async function loginRequest(payload: LoginRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>('/api/auth/login', payload)
  return response.data
}

export async function registerRequest(payload: RegisterRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>('/api/auth/register', payload)
  return response.data
}

