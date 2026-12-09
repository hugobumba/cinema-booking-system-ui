import { httpClient } from '../../../shared/api/httpClient'
import type {
  ReservationCreateRequest,
  ReservationResponse,
  SeatResponse,
  ShowtimeResponse,
} from '../types/reservationTypes'

export async function getShowtimeById(showtimeId: number): Promise<ShowtimeResponse> {
  const response = await httpClient.get<ShowtimeResponse>(`/api/showtimes/${showtimeId}`)
  return response.data
}

export async function listSeatsByRoom(roomId: number): Promise<SeatResponse[]> {
  const response = await httpClient.get<SeatResponse[]>('/api/seats', {
    params: { roomId },
  })
  return response.data
}

export async function listAvailableSeats(showtimeId: number): Promise<SeatResponse[]> {
  const response = await httpClient.get<SeatResponse[]>(`/api/seats/available/${showtimeId}`)
  return response.data
}

export async function listShowtimes() {
  const response = await httpClient.get<ShowtimeResponse[]>('/api/showtimes')
  return response.data
}

export async function createReservation(
  payload: ReservationCreateRequest,
): Promise<ReservationResponse> {
  const response = await httpClient.post<ReservationResponse>('/api/reservations', payload)
  return response.data
}

export async function listReservations(userId?: number): Promise<ReservationResponse[]> {
  const response = await httpClient.get<ReservationResponse[]>('/api/reservations', {
    params: typeof userId === 'number' ? { userId } : undefined,
  })
  return response.data
}

export async function getReservationById(reservationId: number): Promise<ReservationResponse> {
  const response = await httpClient.get<ReservationResponse>(`/api/reservations/${reservationId}`)
  return response.data
}

export async function confirmReservation(reservationId: number): Promise<ReservationResponse> {
  const response = await httpClient.patch<ReservationResponse>(
    `/api/reservations/${reservationId}/confirm`,
  )
  return response.data
}

export async function cancelReservation(reservationId: number): Promise<ReservationResponse> {
  const response = await httpClient.patch<ReservationResponse>(
    `/api/reservations/${reservationId}/cancel`,
  )
  return response.data
}
