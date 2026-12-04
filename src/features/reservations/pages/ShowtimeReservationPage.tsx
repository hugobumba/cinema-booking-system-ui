import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { env } from '../../../shared/config/env'
import {
  confirmReservation,
  createReservation,
  getReservationById,
  getShowtimeById,
  listAvailableSeats,
  listSeatsByRoom,
} from '../api/reservationsApi'
import type { ReservationResponse, SeatResponse, SeatVisualState } from '../types/reservationTypes'

const stepLabels = ['Seats', 'Summary', 'Confirmation']

function formatDateTime(value: string | undefined) {
  if (!value) {
    return 'TBD'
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

function toSeatNumberValue(value: string | undefined) {
  if (!value) {
    return Number.MAX_SAFE_INTEGER
  }

  const parsed = Number(value)
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed
}

function seatLabel(seat: SeatResponse) {
  return `${seat.seatRow ?? '?'}${seat.seatNumber ?? '?'}`
}

function isSeatAlreadyTakenMessage(message: string) {
  const normalized = message.toLowerCase()
  return normalized.includes('already reserved') || normalized.includes('already taken')
}

function getExpiryTimestamp(createdAt: string | undefined) {
  if (!createdAt) {
    return null
  }

  const createdAtMs = new Date(createdAt).getTime()
  if (Number.isNaN(createdAtMs)) {
    return null
  }

  return createdAtMs + env.reservationExpirationMinutes * 60 * 1000
}

function formatCountdown(remainingSeconds: number | null) {
  if (remainingSeconds === null) {
    return 'N/A'
  }

  if (remainingSeconds <= 0) {
    return '00:00'
  }

  const minutes = Math.floor(remainingSeconds / 60)
  const seconds = remainingSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function ShowtimeReservationPage() {
  const queryClient = useQueryClient()
  const { showtimeId } = useParams<{ showtimeId: string }>()
  const parsedShowtimeId = Number(showtimeId)
  const hasValidShowtimeId = Number.isFinite(parsedShowtimeId) && parsedShowtimeId > 0

  const [activeStep, setActiveStep] = useState(0)
  const [selectedSeatIds, setSelectedSeatIds] = useState<number[]>([])
  const [reservation, setReservation] = useState<ReservationResponse | null>(null)
  const [reservationError, setReservationError] = useState<string | null>(null)
  const [nowMs, setNowMs] = useState(() => Date.now())

  const showtimeQuery = useQuery({
    queryKey: ['showtime', parsedShowtimeId],
    queryFn: () => getShowtimeById(parsedShowtimeId),
    enabled: hasValidShowtimeId,
  })

  const roomId = showtimeQuery.data?.roomId

  const seatsQuery = useQuery({
    queryKey: ['seats', 'room', roomId],
    queryFn: () => listSeatsByRoom(roomId as number),
    enabled: typeof roomId === 'number',
  })

  const availableSeatsQuery = useQuery({
    queryKey: ['seats', 'available', parsedShowtimeId],
    queryFn: () => listAvailableSeats(parsedShowtimeId),
    enabled: hasValidShowtimeId,
  })

  const reservationStatusQuery = useQuery({
    queryKey: ['reservation', reservation?.id],
    queryFn: () => getReservationById(reservation?.id as number),
    enabled: typeof reservation?.id === 'number' && activeStep === 2,
    refetchInterval: reservation?.status === 'PENDING' ? 5000 : false,
  })

  const currentReservation = reservationStatusQuery.data ?? reservation

  useEffect(() => {
    if (activeStep !== 2 || currentReservation?.status !== 'PENDING') {
      return
    }

    const timerId = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)

    return () => window.clearInterval(timerId)
  }, [activeStep, currentReservation?.status])

  const createReservationMutation = useMutation({
    mutationFn: createReservation,
    onSuccess: (createdReservation) => {
      setReservationError(null)
      setReservation(createdReservation)
      setActiveStep(2)
      queryClient.invalidateQueries({ queryKey: ['seats', 'available', parsedShowtimeId] })
    },
    onError: (error) => {
      const message = getApiErrorMessage(error, 'Could not create reservation.')
      setReservationError(
        isSeatAlreadyTakenMessage(message)
          ? 'One or more selected seats have just been occupied. Refresh availability and choose different seats.'
          : message,
      )
      queryClient.invalidateQueries({ queryKey: ['seats', 'available', parsedShowtimeId] })
    },
  })

  const confirmReservationMutation = useMutation({
    mutationFn: confirmReservation,
    onSuccess: (updatedReservation) => {
      setReservation(updatedReservation)
      queryClient.invalidateQueries({ queryKey: ['reservation', updatedReservation.id] })
      queryClient.invalidateQueries({ queryKey: ['seats', 'available', parsedShowtimeId] })
    },
  })

  const availableSeatIdSet = useMemo(() => {
    return new Set((availableSeatsQuery.data ?? []).map((seat) => seat.id).filter((value): value is number => typeof value === 'number'))
  }, [availableSeatsQuery.data])

  const sortedSeats = useMemo(() => {
    return [...(seatsQuery.data ?? [])].sort((a, b) => {
      const rowA = a.seatRow ?? 'Z'
      const rowB = b.seatRow ?? 'Z'
      if (rowA !== rowB) {
        return rowA.localeCompare(rowB)
      }

      return toSeatNumberValue(a.seatNumber) - toSeatNumberValue(b.seatNumber)
    })
  }, [seatsQuery.data])

  const seatsByRow = useMemo(() => {
    const grouped = new Map<string, SeatResponse[]>()

    for (const seat of sortedSeats) {
      const row = seat.seatRow ?? '?'
      const current = grouped.get(row) ?? []
      current.push(seat)
      grouped.set(row, current)
    }

    return grouped
  }, [sortedSeats])

  const showtimePrice = showtimeQuery.data?.price
  const totalPrice = typeof showtimePrice === 'number' ? showtimePrice * selectedSeatIds.length : undefined

  const selectedSeats = useMemo(() => {
    const selected = new Set(selectedSeatIds)
    return sortedSeats.filter((seat) => typeof seat.id === 'number' && selected.has(seat.id))
  }, [selectedSeatIds, sortedSeats])

  const expirationTimestamp = getExpiryTimestamp(currentReservation?.createdAt)
  const remainingSeconds =
    expirationTimestamp === null ? null : Math.max(0, Math.ceil((expirationTimestamp - nowMs) / 1000))

  const toggleSeatSelection = (seatId: number) => {
    setSelectedSeatIds((current) => {
      if (current.includes(seatId)) {
        return current.filter((value) => value !== seatId)
      }

      return [...current, seatId]
    })
  }

  const goToSummary = () => {
    setReservationError(null)
    setActiveStep(1)
  }

  const createPendingReservation = async () => {
    setReservationError(null)
    await createReservationMutation.mutateAsync({
      showtimeId: parsedShowtimeId,
      seatIds: selectedSeatIds,
    })
  }

  const confirmPendingReservation = async () => {
    if (!currentReservation?.id) {
      return
    }

    await confirmReservationMutation.mutateAsync(currentReservation.id)
  }

  if (!hasValidShowtimeId) {
    return <Alert severity="error">Invalid showtime identifier.</Alert>
  }

  const isShowtimeLoading = showtimeQuery.isLoading
  const isShowtimeError = showtimeQuery.isError

  return (
    <Stack spacing={3}>
      <Button component={RouterLink} to="/movies" variant="text" sx={{ width: 'fit-content', px: 0 }}>
        Back to catalog
      </Button>

      <Typography variant="h4" component="h1">
        Reserve seats
      </Typography>

      {isShowtimeLoading ? (
        <Stack spacing={1}>
          <Skeleton variant="text" width="40%" />
          <Skeleton variant="text" width="30%" />
        </Stack>
      ) : null}

      {isShowtimeError ? (
        <Alert severity="error">{getApiErrorMessage(showtimeQuery.error, 'Could not load this session.')}</Alert>
      ) : null}

      {!isShowtimeLoading && !isShowtimeError && showtimeQuery.data ? (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
          <Chip label={`Session: ${formatDateTime(showtimeQuery.data.startTime)}`} />
          <Chip label={`Room #${showtimeQuery.data.roomId ?? 'N/A'}`} variant="outlined" />
          <Chip label={`Price: ${formatPrice(showtimeQuery.data.price)}`} variant="outlined" />
        </Box>
      ) : null}

      <Stepper activeStep={activeStep} alternativeLabel>
        {stepLabels.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {activeStep === 0 ? (
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">
            Choose seats
          </Typography>

          {seatsQuery.isLoading || availableSeatsQuery.isLoading ? (
            <Stack spacing={1.5}>
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} variant="rounded" height={48} />
              ))}
            </Stack>
          ) : null}

          {seatsQuery.isError ? (
            <Alert severity="error">{getApiErrorMessage(seatsQuery.error, 'Could not load room seats.')}</Alert>
          ) : null}

          {availableSeatsQuery.isError ? (
            <Alert severity="error">
              {getApiErrorMessage(availableSeatsQuery.error, 'Could not load seat availability.')}
            </Alert>
          ) : null}

          {!seatsQuery.isLoading && !availableSeatsQuery.isLoading && sortedSeats.length === 0 ? (
            <Alert severity="info">No seats are configured for this room.</Alert>
          ) : null}

          {!seatsQuery.isLoading && !availableSeatsQuery.isLoading && sortedSeats.length > 0 ? (
            <Stack spacing={1.5}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip size="small" label="Available" color="success" variant="outlined" />
                <Chip size="small" label="Selected" color="primary" />
                <Chip size="small" label="Occupied" color="error" variant="outlined" />
              </Box>

              {[...seatsByRow.entries()].map(([row, rowSeats]) => (
                <Box
                  key={row}
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '70px 1fr' },
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Row {row}
                  </Typography>

                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {rowSeats.map((seat) => {
                      if (typeof seat.id !== 'number') {
                        return null
                      }

                      const isSelected = selectedSeatIds.includes(seat.id)
                      const isAvailable = availableSeatIdSet.has(seat.id)
                      const visualState: SeatVisualState = isSelected
                        ? 'selected'
                        : isAvailable
                          ? 'available'
                          : 'occupied'

                      const disabled = visualState === 'occupied'

                      return (
                        <Button
                          key={seat.id}
                          size="small"
                          variant={visualState === 'selected' ? 'contained' : 'outlined'}
                          color={visualState === 'occupied' ? 'error' : visualState === 'selected' ? 'primary' : 'success'}
                          disabled={disabled}
                          onClick={() => toggleSeatSelection(seat.id as number)}
                        >
                          {seatLabel(seat)}
                        </Button>
                      )
                    })}
                  </Box>
                </Box>
              ))}
            </Stack>
          ) : null}

          <Divider />

          <Typography variant="body2" color="text.secondary">
            Selected seats: {selectedSeatIds.length} | Total: {formatPrice(totalPrice)}
          </Typography>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="contained" onClick={goToSummary} disabled={selectedSeatIds.length === 0}>
              Continue
            </Button>
          </Box>
        </Stack>
      ) : null}

      {activeStep === 1 ? (
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">
            Reservation summary
          </Typography>

          <Card variant="outlined">
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="body2" color="text.secondary">
                  Session: {formatDateTime(showtimeQuery.data?.startTime)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Seats: {selectedSeats.map((seat) => seatLabel(seat)).join(', ')}
                </Typography>
                <Typography variant="subtitle1">Total: {formatPrice(totalPrice)}</Typography>
              </Stack>
            </CardContent>
          </Card>

          {reservationError ? <Alert severity="error">{reservationError}</Alert> : null}

          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
            <Button variant="outlined" onClick={() => setActiveStep(0)}>
              Back
            </Button>
            <Button variant="contained" onClick={createPendingReservation} disabled={createReservationMutation.isPending}>
              {createReservationMutation.isPending ? 'Creating reservation...' : 'Create reservation'}
            </Button>
          </Box>
        </Stack>
      ) : null}

      {activeStep === 2 ? (
        <Stack spacing={2}>
          <Typography variant="h6" component="h2">
            Confirmation
          </Typography>

          {!currentReservation ? (
            <Alert severity="warning">Reservation data is missing.</Alert>
          ) : (
            <>
              <Card variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="body2" color="text.secondary">
                      Reservation ID: {currentReservation.id ?? 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Status: {currentReservation.status ?? 'N/A'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Seats: {selectedSeats.map((seat) => seatLabel(seat)).join(', ')}
                    </Typography>
                    <Typography variant="subtitle1">Total: {formatPrice(currentReservation.totalPrice)}</Typography>
                  </Stack>
                </CardContent>
              </Card>

              {currentReservation.status === 'PENDING' ? (
                <Alert severity={remainingSeconds === 0 ? 'warning' : 'info'}>
                  Expires in: {formatCountdown(remainingSeconds)}
                </Alert>
              ) : null}

              {confirmReservationMutation.isError ? (
                <Alert severity="error">
                  {getApiErrorMessage(confirmReservationMutation.error, 'Could not confirm reservation.')}
                </Alert>
              ) : null}

              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                <Button component={RouterLink} to="/movies" variant="outlined">
                  Back to catalog
                </Button>

                <Button
                  variant="contained"
                  onClick={confirmPendingReservation}
                  disabled={
                    currentReservation.status !== 'PENDING' || remainingSeconds === 0 || confirmReservationMutation.isPending
                  }
                >
                  {confirmReservationMutation.isPending ? 'Confirming...' : 'Confirm reservation'}
                </Button>
              </Box>
            </>
          )}
        </Stack>
      ) : null}
    </Stack>
  )
}


