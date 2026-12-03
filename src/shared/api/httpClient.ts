import axios from 'axios'
import { env } from '../config/env'

type AccessTokenResolver = () => string | null
type UnauthorizedHandler = () => void

let resolveAccessToken: AccessTokenResolver = () => null
let handleUnauthorized: UnauthorizedHandler = () => {}

export function isAuthEndpointUrl(url: string | undefined): boolean {
  const requestUrl = String(url ?? '')
  return requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register')
}

export const httpClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const token = resolveAccessToken()

  if (token && !isAuthEndpointUrl(config.url)) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status
    const isAuthEndpoint = isAuthEndpointUrl(error.config?.url)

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

