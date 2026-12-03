import axios from 'axios'
import { env } from '../config/env'

type AccessTokenResolver = () => string | null
type UnauthorizedHandler = () => void

let resolveAccessToken: AccessTokenResolver = () => null
let handleUnauthorized: UnauthorizedHandler = () => {}

export const httpClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const token = resolveAccessToken()

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status
    const requestUrl = String(error.config?.url ?? '')
    const isAuthEndpoint = requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register')

    if (status === 401 && !isAuthEndpoint) {
      handleUnauthorized()
    }

    return Promise.reject(error)
  },
)

export function configureHttpClientAuth(config: {
  resolveToken: AccessTokenResolver
  onUnauthorized: UnauthorizedHandler
}) {
  resolveAccessToken = config.resolveToken
  handleUnauthorized = config.onUnauthorized
}

