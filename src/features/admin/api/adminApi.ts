import { httpClient } from '../../../shared/api/httpClient'
import type { components } from '../../../shared/api/generated/openapi'

type CinemaRequest = components['schemas']['CinemaRequestDTO']
type CinemaResponse = components['schemas']['CinemaResponseDTO']

type RoomRequest = components['schemas']['RoomRequestDTO']
type RoomResponse = components['schemas']['RoomResponseDTO']

type SeatRequest = components['schemas']['SeatRequestDTO']
type SeatResponse = components['schemas']['SeatResponseDTO']

type MovieRequest = components['schemas']['MovieRequestDTO']
type MovieResponse = components['schemas']['MovieResponseDTO']

type ShowtimeRequest = components['schemas']['ShowtimeRequestDTO']
type ShowtimeResponse = components['schemas']['ShowtimeResponseDTO']

type ReservationResponse = components['schemas']['ReservationResponseDTO']
type ReservationStatusUpdateRequest = components['schemas']['ReservationStatusUpdateRequest']

type UserResponse = components['schemas']['UserResponseDTO']

export async function listCinemas() {
  const response = await httpClient.get<CinemaResponse[]>('/api/cinemas')
  return response.data
}

export async function createCinema(payload: CinemaRequest) {
  const response = await httpClient.post<CinemaResponse>('/api/cinemas', payload)
  return response.data
}

export async function deleteCinema(id: number) {
  await httpClient.delete(`/api/cinemas/${id}`)
}

export async function listRooms() {
  const response = await httpClient.get<RoomResponse[]>('/api/rooms')
  return response.data
}

export async function createRoom(payload: RoomRequest) {
  const response = await httpClient.post<RoomResponse>('/api/rooms', payload)
  return response.data
}

export async function deleteRoom(id: number) {
  await httpClient.delete(`/api/rooms/${id}`)
}

export async function listSeats(roomId?: number) {
  const response = await httpClient.get<SeatResponse[]>('/api/seats', {
    params: typeof roomId === 'number' ? { roomId } : undefined,
  })
  return response.data
}

export async function createSeat(payload: SeatRequest) {
  const response = await httpClient.post<SeatResponse>('/api/seats', payload)
  return response.data
}

export async function deleteSeat(id: number) {
  await httpClient.delete(`/api/seats/${id}`)
}

export async function listMovies() {
  const response = await httpClient.get<MovieResponse[]>('/api/movies')
  return response.data
}

export async function createMovie(payload: MovieRequest) {
  const response = await httpClient.post<MovieResponse>('/api/movies', payload)
  return response.data
}

export async function deleteMovie(id: number) {
  await httpClient.delete(`/api/movies/${id}`)
}

export async function listShowtimes() {
  const response = await httpClient.get<ShowtimeResponse[]>('/api/showtimes')
  return response.data
}

export async function createShowtime(payload: ShowtimeRequest) {
  const response = await httpClient.post<ShowtimeResponse>('/api/showtimes', payload)
  return response.data
}

export async function deleteShowtime(id: number) {
  await httpClient.delete(`/api/showtimes/${id}`)
}

export async function listReservations() {
  const response = await httpClient.get<ReservationResponse[]>('/api/reservations')
  return response.data
}

export async function updateReservationStatus(
  id: number,
  status: ReservationStatusUpdateRequest['status'],
) {
  const response = await httpClient.patch<ReservationResponse>(`/api/reservations/${id}/status`, {
    status,
  })
  return response.data
}

export async function listUsers() {
  const response = await httpClient.get<UserResponse[]>('/api/users')
  return response.data
}
