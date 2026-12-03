import { httpClient } from '../../../shared/api/httpClient'
import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/authTypes'

export async function loginRequest(payload: LoginRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>('/api/auth/login', payload)
  return response.data
}

export async function registerRequest(payload: RegisterRequest): Promise<AuthResponse> {
  const response = await httpClient.post<AuthResponse>('/api/auth/register', payload)
  return response.data
}


