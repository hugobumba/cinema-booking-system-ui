import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { useAuth } from '../../auth/hooks/useAuth'
import { listMovies } from '../../movies/api/moviesApi'
import {
  cancelReservation,
  confirmReservation,
  listReservations,
  listSeatsByRoom,
  listShowtimes,
} from '../../reservations/api/reservationsApi'
import type { ReservationResponse } from '../../reservations/types/reservationTypes'

type ReservationStatusFilter = 'ALL' | 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED'

function formatDateTime(value: string | undefined) {
  if (!value) {
    return 'N/A'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function formatPrice(value: number | undefined) {
  if (typeof value !== 'number') {
    return 'N/A'
  }

  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
  }).format(value)
}

function isActionAllowed(reservation: ReservationResponse, action: 'confirm' | 'cancel') {
  const status = reservation.status

  if (action === 'confirm') {
    return status === 'PENDING'
  }

  if (action === 'cancel') {
    return status === 'PENDING' || status === 'CONFIRMED'
  }

  return false
}

function hasReservationId(
  reservation: ReservationResponse,
): reservation is ReservationResponse & { id: number } {
  return typeof reservation.id === 'number'
}

function formatSeatReference(seatRow: string | undefined, seatNumber: string | undefined) {
  if (!seatRow && !seatNumber) {
    return null
  }

  return `${seatRow ?? '?'}${seatNumber ?? '?'}`
}

export function MyReservationsPage() {
  const queryClient = useQueryClient()
  const { session } = useAuth()
  const [statusFilter, setStatusFilter] = useState<ReservationStatusFilter>('ALL')

  const reservationsQuery = useQuery({
    queryKey: ['reservations', 'mine', session?.userId],
    queryFn: () => listReservations(session?.userId),
    enabled: typeof session?.userId === 'number',
  })

  const confirmMutation = useMutation({
    mutationFn: confirmReservation,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['reservations', 'mine', session?.userId] }),
  })

  const cancelMutation = useMutation({
    mutationFn: cancelReservation,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['reservations', 'mine', session?.userId] }),
  })

  const filteredReservations = useMemo(() => {
    const source = reservationsQuery.data ?? []
    if (statusFilter === 'ALL') {
      return source
    }

    return source.filter((reservation) => reservation.status === statusFilter)
  }, [reservationsQuery.data, statusFilter])

  const showtimesQuery = useQuery({
    queryKey: ['showtimes', 'all'],
    queryFn: listShowtimes,
    enabled: filteredReservations.length > 0,
  })

  const moviesQuery = useQuery({
    queryKey: ['movies', 'all'],
    queryFn: () => listMovies(),
    enabled: filteredReservations.length > 0,
  })

  const showtimeById = useMemo(() => {
    return new Map((showtimesQuery.data ?? []).map((showtime) => [showtime.id, showtime]))
  }, [showtimesQuery.data])

  const movieTitleById = useMemo(() => {
    return new Map(
      (moviesQuery.data ?? []).map((movie) => [movie.id, movie.title ?? `Movie #${movie.id}`]),
    )
  }, [moviesQuery.data])

  const roomIds = useMemo(() => {
    const ids = new Set<number>()
    for (const reservation of filteredReservations) {
      const showtime = showtimeById.get(reservation.showtimeId)
      if (typeof showtime?.roomId === 'number') {
        ids.add(showtime.roomId)
      }
    }
    return [...ids].sort((a, b) => a - b)
  }, [filteredReservations, showtimeById])

  const seatsByRoomQuery = useQuery({
    queryKey: ['seats', 'rooms', roomIds],
    queryFn: async () => {
      const entries = await Promise.all(
        roomIds.map(async (roomId) => [roomId, await listSeatsByRoom(roomId)] as const),
      )
      return new Map(entries)
    },
    enabled: roomIds.length > 0,
  })

  const seatReferenceById = useMemo(() => {
    const references = new Map<number, string>()
    for (const roomSeats of seatsByRoomQuery.data?.values() ?? []) {
      for (const seat of roomSeats) {
        if (typeof seat.id !== 'number') {
          continue
        }
        const reference = formatSeatReference(seat.seatRow, seat.seatNumber)
        if (reference) {
          references.set(seat.id, reference)
        }
      }
    }
    return references
  }, [seatsByRoomQuery.data])

  const mutationError = confirmMutation.error ?? cancelMutation.error

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        My reservations
      </Typography>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
        <Typography color="text.secondary">
          Track reservation status, confirm pending reservations, or cancel bookings.
        </Typography>
        <FormControl sx={{ minWidth: 200 }} size="small">
          <InputLabel id="reservation-status-filter-label">Status</InputLabel>
          <Select
            labelId="reservation-status-filter-label"
            value={statusFilter}
            label="Status"
            onChange={(event) => setStatusFilter(event.target.value as ReservationStatusFilter)}
          >
            <MenuItem value="ALL">All</MenuItem>
            <MenuItem value="PENDING">Pending</MenuItem>
            <MenuItem value="CONFIRMED">Confirmed</MenuItem>
            <MenuItem value="CANCELLED">Cancelled</MenuItem>
            <MenuItem value="EXPIRED">Expired</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {reservationsQuery.isLoading ? (
        <Stack spacing={1.5}>
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} variant="rounded" height={110} />
          ))}
        </Stack>
      ) : null}

      {reservationsQuery.isError ? (
        <Alert severity="error">
          {getApiErrorMessage(reservationsQuery.error, 'Could not load reservations.')}
        </Alert>
      ) : null}

      {mutationError ? (
        <Alert severity="error">
          {getApiErrorMessage(mutationError, 'Could not update reservation status.')}
        </Alert>
      ) : null}

      {seatsByRoomQuery.isError ? (
        <Alert severity="warning">
          Could not enrich seat references. Showing seat IDs instead.
        </Alert>
      ) : null}

      {!reservationsQuery.isLoading &&
      !reservationsQuery.isError &&
      filteredReservations.length === 0 ? (
        <Alert severity="info">No reservations found for the selected status.</Alert>
      ) : null}

      {!reservationsQuery.isLoading &&
      !reservationsQuery.isError &&
      filteredReservations.length > 0 ? (
        <Stack spacing={1.5}>
          {filteredReservations.map((reservation) => (
            <Card key={reservation.id} variant="outlined">
              <CardContent>
                <Stack spacing={1.5}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 1,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Typography variant="subtitle1">
                      Reservation #{reservation.id ?? 'N/A'}
                    </Typography>
                    <Chip size="small" label={reservation.status ?? 'N/A'} color="primary" />
                  </Box>

                  <Typography variant="body2" color="text.secondary">
                    Session:{' '}
                    {(() => {
                      const showtime = showtimeById.get(reservation.showtimeId)
                      if (!showtime) {
                        return `#${reservation.showtimeId ?? 'N/A'}`
                      }

                      const movieTitle =
                        movieTitleById.get(showtime.movieId) ??
                        `Movie #${showtime.movieId ?? 'N/A'}`
                      return `${movieTitle} - ${formatDateTime(showtime.startTime)}`
                    })()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Seats:{' '}
                    {(reservation.seatIds ?? [])
                      .map((seatId) => seatReferenceById.get(seatId) ?? `#${seatId}`)
                      .join(', ') || 'N/A'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Created: {formatDateTime(reservation.createdAt)}
                  </Typography>
                  <Typography variant="subtitle2">
                    Total: {formatPrice(reservation.totalPrice)}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      size="small"
                      variant="contained"
                      disabled={
                        !hasReservationId(reservation) ||
                        !isActionAllowed(reservation, 'confirm') ||
                        confirmMutation.isPending
                      }
                      onClick={() => {
                        if (!hasReservationId(reservation)) {
                          return
                        }
                        confirmMutation.mutate(reservation.id)
                      }}
                    >
                      Confirm
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      disabled={
                        !hasReservationId(reservation) ||
                        !isActionAllowed(reservation, 'cancel') ||
                        cancelMutation.isPending
                      }
                      onClick={() => {
                        if (!hasReservationId(reservation)) {
                          return
                        }
                        cancelMutation.mutate(reservation.id)
                      }}
                    >
                      Cancel
                    </Button>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : null}
    </Stack>
  )
}
