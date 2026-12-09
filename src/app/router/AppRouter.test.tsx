// @vitest-environment jsdom

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRouter } from './AppRouter'
import { authContext, type AuthContextValue } from '../../features/auth/context/authContextValue'
import type { AuthSession } from '../../features/auth/types/authTypes'

function renderRouter(initialPath: string, session: AuthSession | null) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  })

  const authValue: AuthContextValue = {
    session,
    isAuthenticated: session !== null,
    login: async () => {
      throw new Error('not implemented in test')
    },
    register: async () => {
      throw new Error('not implemented in test')
    },
    logout: () => undefined,
  }

  render(
    <QueryClientProvider client={queryClient}>
      <authContext.Provider value={authValue}>
        <MemoryRouter initialEntries={[initialPath]}>
          <AppRouter />
        </MemoryRouter>
      </authContext.Provider>
    </QueryClientProvider>,
  )
}

describe('AppRouter profile route protection', () => {
  it('redirects unauthenticated users from /profile to login', async () => {
    renderRouter('/profile', null)

    expect(await screen.findByRole('heading', { name: /sign in/i })).toBeTruthy()
  })

  it('allows authenticated users to access /profile', async () => {
    renderRouter('/profile', {
      userId: 7,
      email: 'customer@mail.com',
      role: 'CUSTOMER',
      tokenType: 'Bearer',
      accessToken: 'token',
    })

    expect(await screen.findByRole('heading', { name: 'Profile' })).toBeTruthy()
    expect(screen.getByText(/customer@mail.com/i)).toBeTruthy()
  })
})

