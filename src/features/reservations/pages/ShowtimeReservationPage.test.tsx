// @vitest-environment jsdom

import { AxiosError } from 'axios'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup } from '@testing-library/react'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authContext, type AuthContextValue } from '../../auth/context/authContextValue'
import type { ReservationResponse, SeatResponse, ShowtimeResponse } from '../types/reservationTypes'
import { ShowtimeReservationPage } from './ShowtimeReservationPage'

vi.mock('../api/reservationsApi', () => ({
  getShowtimeById: vi.fn(),
  listSeatsByRoom: vi.fn(),
  listAvailableSeats: vi.fn(),
  createReservation: vi.fn(),
  getReservationById: vi.fn(),
  confirmReservation: vi.fn(),
}))

import {
  confirmReservation,
  createReservation,
  getReservationById,
  getShowtimeById,
  listAvailableSeats,
  listSeatsByRoom,
} from '../api/reservationsApi'

const mockedGetShowtimeById = vi.mocked(getShowtimeById)
const mockedListSeatsByRoom = vi.mocked(listSeatsByRoom)
const mockedListAvailableSeats = vi.mocked(listAvailableSeats)
const mockedCreateReservation = vi.mocked(createReservation)
const mockedGetReservationById = vi.mocked(getReservationById)
const mockedConfirmReservation = vi.mocked(confirmReservation)

const showtime: ShowtimeResponse = {
  id: 10,
  roomId: 1,
  movieId: 1,
  startTime: '2099-01-01T20:00:00Z',
  price: 10,
}

const seats: SeatResponse[] = [
  {
    id: 1,
    roomId: 1,
    seatRow: 'A',
    seatNumber: '1',
  },
]

function renderReservationPage() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })

  const authValue: AuthContextValue = {
    session: {
      userId: 2,
      email: 'customer@mail.com',
      role: 'CUSTOMER',
      tokenType: 'Bearer',
      accessToken: 'token',
    },
    isAuthenticated: true,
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
        <MemoryRouter initialEntries={['/showtimes/10/reserve']}>
          <Routes>
            <Route path="/showtimes/:showtimeId/reserve" element={<ShowtimeReservationPage />} />
          </Routes>
        </MemoryRouter>
      </authContext.Provider>
    </QueryClientProvider>,
  )
}

function buildReservation(overrides: Partial<ReservationResponse> = {}): ReservationResponse {
  return {
    id: 99,
    userId: 2,
    showtimeId: 10,
    seatIds: [1],
    totalPrice: 10,
    status: 'PENDING',
    createdAt: '2099-01-01T18:00:00Z',
    ...overrides,
  }
}

function buildApiError(message: string) {
  const error = new AxiosError(message)
  ;(error as AxiosError & { response?: unknown }).response = {
    data: { message },
    status: 409,
    statusText: 'Conflict',
    headers: {},
    config: { headers: {} as never },
  }
  return error
}

beforeEach(() => {
  sessionStorage.clear()
  vi.clearAllMocks()

  mockedGetShowtimeById.mockResolvedValue(showtime)
  mockedListSeatsByRoom.mockResolvedValue(seats)
  mockedListAvailableSeats.mockResolvedValue(seats)
  mockedGetReservationById.mockResolvedValue(buildReservation())
})

afterEach(() => {
  cleanup()
  sessionStorage.clear()
})

describe('ShowtimeReservationPage critical flow', () => {
  it('creates and confirms a reservation', async () => {
    const user = userEvent.setup()
    mockedGetReservationById
      .mockResolvedValueOnce(buildReservation())
      .mockResolvedValue(buildReservation({ status: 'CONFIRMED' }))
    mockedCreateReservation.mockResolvedValue(buildReservation())
    mockedConfirmReservation.mockResolvedValue(buildReservation({ status: 'CONFIRMED' }))

    renderReservationPage()

    await user.click(await screen.findByRole('button', { name: /seat a1 is available/i }))
    await user.click(screen.getByRole('button', { name: /continue/i }))
    await user.click(screen.getByRole('button', { name: /create reservation/i }))

    expect(await screen.findByText(/status: pending/i)).toBeTruthy()

    await user.click(screen.getByRole('button', { name: /confirm reservation/i }))

    await waitFor(() => {
      expect(mockedConfirmReservation).toHaveBeenCalled()
      expect(mockedConfirmReservation.mock.calls[0]?.[0]).toBe(99)
    })

    await waitFor(() => {
      expect(screen.getByText(/status:\s*confirmed/i)).toBeTruthy()
    })
  })

  it('shows API error when confirmation fails', async () => {
    const user = userEvent.setup()
    const createdReservation = buildReservation()
    mockedCreateReservation.mockResolvedValue(createdReservation)
    mockedConfirmReservation.mockRejectedValue(buildApiError('Reservation already expired.'))

    renderReservationPage()

    await user.click(await screen.findByRole('button', { name: /seat a1 is available/i }))
    await user.click(screen.getByRole('button', { name: /continue/i }))
    await user.click(screen.getByRole('button', { name: /create reservation/i }))
    await user.click(await screen.findByRole('button', { name: /confirm reservation/i }))

    expect(await screen.findByText(/reservation already expired\./i)).toBeTruthy()
  })

  it('keeps confirm button disabled when reservation is expired', async () => {
    sessionStorage.setItem(
      'cbs.reservation.draft.user.2.10',
      JSON.stringify({ reservationId: 99, selectedSeatIds: [1] }),
    )
    mockedGetReservationById.mockResolvedValue(buildReservation({ status: 'EXPIRED' }))

    renderReservationPage()

    expect(await screen.findByText(/status: expired/i)).toBeTruthy()

    const confirmButton = screen.getByRole('button', { name: /confirm reservation/i })
    expect(confirmButton.getAttribute('disabled')).not.toBeNull()
  })
})






