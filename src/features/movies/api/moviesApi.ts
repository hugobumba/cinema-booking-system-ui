import { httpClient } from '../../../shared/api/httpClient'
import type { MovieGenre, MovieResponse, ShowtimeResponse } from '../types/movieTypes'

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


