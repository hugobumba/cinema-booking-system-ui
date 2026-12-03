import type { components } from '../../../shared/api/generated/openapi'

export type MovieResponse = components['schemas']['MovieResponseDTO']
export type ShowtimeResponse = components['schemas']['ShowtimeResponseDTO']
export type MovieGenre = components['schemas']['MovieRequestDTO']['genre']

export const MOVIE_GENRES: MovieGenre[] = [
  'ACTION',
  'COMEDY',
  'DRAMA',
  'HORROR',
  'THRILLER',
  'ROMANCE',
  'ANIMATION',
  'ADVENTURE',
  'SCIENCE_FICTION',
  'BIOGRAPHY',
]

