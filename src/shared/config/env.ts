const apiUrl = import.meta.env.VITE_API_URL
const reservationExpirationMinutesRaw = import.meta.env.VITE_RESERVATION_EXPIRATION_MINUTES
const parsedReservationExpirationMinutes = Number(reservationExpirationMinutesRaw)
const reservationExpirationMinutes =
  Number.isFinite(parsedReservationExpirationMinutes) && parsedReservationExpirationMinutes > 0
    ? parsedReservationExpirationMinutes
    : 10

if (!apiUrl) {
  throw new Error('Missing VITE_API_URL environment variable')
}

export const env = {
  apiUrl,
  reservationExpirationMinutes,
}
