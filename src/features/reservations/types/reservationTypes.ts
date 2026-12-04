import type { components } from '../../../shared/api/generated/openapi'

export type SeatResponse = components['schemas']['SeatResponseDTO']
export type ShowtimeResponse = components['schemas']['ShowtimeResponseDTO']
export type ReservationResponse = components['schemas']['ReservationResponseDTO']
export type ReservationCreateRequest = components['schemas']['ReservationCreationRequestDTO']

export type SeatVisualState = 'available' | 'selected' | 'occupied'

