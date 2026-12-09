import axios from 'axios'
import { env } from '../config/env'

type AccessTokenResolver = () => string | null
type UnauthorizedHandler = (tokenUsed: string | null) => void
type RequestConfigWithTokenMeta = {
  _tokenUsed?: string | null
}

let resolveAccessToken: AccessTokenResolver = () => null
let handleUnauthorized: UnauthorizedHandler = () => {}

export function isAuthEndpointUrl(url: string | undefined): boolean {
  const requestUrl = String(url ?? '')
  return requestUrl.includes('/api/auth/login') || requestUrl.includes('/api/auth/register')
}

export function shouldHandleUnauthorized(
  status: number | undefined,
  requestUrl: string | undefined,
  tokenUsed: string | null,
  currentToken: string | null,
): boolean {
  if (status !== 401) {
    return false
  }

  if (isAuthEndpointUrl(requestUrl)) {
    return false
  }

  // Ignore 401 responses from requests that were sent without an access token.
  if (!tokenUsed) {
    return false
  }

  // Ignore delayed 401 responses from an older token after session refresh/login.
  if (tokenUsed && currentToken && tokenUsed !== currentToken) {
    return false
  }

  return true
}

export const httpClient = axios.create({
  baseURL: env.apiUrl,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const token = resolveAccessToken()

  // Keep the exact token attached to this request config only (never sent to the server).
  ;(config as typeof config & RequestConfigWithTokenMeta)._tokenUsed = token

  if (token && !isAuthEndpointUrl(config.url)) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status
    const tokenUsed =
      (error.config as RequestConfigWithTokenMeta | undefined)?._tokenUsed ?? null
    const currentToken = resolveAccessToken()

    if (shouldHandleUnauthorized(status, error.config?.url, tokenUsed, currentToken)) {
      handleUnauthorized(tokenUsed)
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

