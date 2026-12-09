import { httpClient } from '../../../shared/api/httpClient'
import type { CinemaResponse, MovieGenre, MovieResponse, RoomResponse, ShowtimeResponse } from '../types/movieTypes'

export async function listMovies(genre?: MovieGenre): Promise<MovieResponse[]> {
  const response = await httpClient.get<MovieResponse[]>('/api/movies', {
    params: genre ? { genre } : undefined,
  })

  return response.data
}

export async function getMovieById(movieId: number): Promise<MovieResponse> {
  const response = await httpClient.get<MovieResponse>(`/api/movies/${movieId}`)
  return response.data
}

export async function listShowtimesByMovie(movieId: number): Promise<ShowtimeResponse[]> {
  const response = await httpClient.get<ShowtimeResponse[]>('/api/showtimes', {
    params: { movieId },
  })

  return response.data
}

export async function listRooms(): Promise<RoomResponse[]> {
  const response = await httpClient.get<RoomResponse[]>('/api/rooms')
  return response.data
}

export async function listCinemas(): Promise<CinemaResponse[]> {
  const response = await httpClient.get<CinemaResponse[]>('/api/cinemas')
  return response.data
}


