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
import { listReservations, listUsers, updateReservationStatus } from '../api/adminApi'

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

function hasReservationId<T extends { id?: number }>(
  reservation: T,
): reservation is T & { id: number } {
  return typeof reservation.id === 'number'
}

export function AdminOperationsPage() {
  const queryClient = useQueryClient()
  const [statusFilter, setStatusFilter] = useState<ReservationStatusFilter>('ALL')

  const reservationsQuery = useQuery({
    queryKey: ['admin', 'reservations'],
    queryFn: listReservations,
  })

  const usersQuery = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: listUsers,
  })

  const updateStatusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: number
      status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'EXPIRED'
    }) => updateReservationStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'reservations'] }),
  })

  const filteredReservations = useMemo(() => {
    const source = reservationsQuery.data ?? []
    if (statusFilter === 'ALL') {
      return source
    }

    return source.filter((reservation) => reservation.status === statusFilter)
  }, [reservationsQuery.data, statusFilter])

  const queryError = reservationsQuery.error ?? usersQuery.error

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Admin operations
      </Typography>

      <Typography color="text.secondary">Manage reservations and inspect user accounts.</Typography>

      {queryError ? (
        <Alert severity="error">
          {getApiErrorMessage(queryError, 'Could not load operations data.')}
        </Alert>
      ) : null}

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Box
              sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
            >
              <Typography variant="h6">Reservations</Typography>

              <FormControl sx={{ minWidth: 200 }} size="small">
                <InputLabel id="admin-reservation-status-filter-label">Status</InputLabel>
                <Select
                  labelId="admin-reservation-status-filter-label"
                  value={statusFilter}
                  label="Status"
                  onChange={(event) =>
                    setStatusFilter(event.target.value as ReservationStatusFilter)
                  }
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
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} variant="rounded" height={110} />
                ))}
              </Stack>
            ) : null}

            {updateStatusMutation.isError ? (
              <Alert severity="error">
                {getApiErrorMessage(
                  updateStatusMutation.error,
                  'Could not update reservation status.',
                )}
              </Alert>
            ) : null}

            {!reservationsQuery.isLoading && filteredReservations.length === 0 ? (
              <Alert severity="info">No reservations found for this filter.</Alert>
            ) : null}

            {!reservationsQuery.isLoading && filteredReservations.length > 0 ? (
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
                          User ID: {reservation.userId ?? 'N/A'} | Showtime ID:{' '}
                          {reservation.showtimeId ?? 'N/A'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Seats: {(reservation.seatIds ?? []).join(', ') || 'N/A'}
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
                              reservation.status !== 'PENDING' ||
                              updateStatusMutation.isPending
                            }
                            onClick={() => {
                              if (!hasReservationId(reservation)) {
                                return
                              }
                              updateStatusMutation.mutate({
                                id: reservation.id,
                                status: 'CONFIRMED',
                              })
                            }}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            color="error"
                            disabled={
                              (reservation.status !== 'PENDING' &&
                                reservation.status !== 'CONFIRMED') ||
                              updateStatusMutation.isPending
                            }
                            onClick={() => {
                              if (!hasReservationId(reservation)) {
                                return
                              }
                              updateStatusMutation.mutate({
                                id: reservation.id,
                                status: 'CANCELLED',
                              })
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
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Users</Typography>

            {usersQuery.isLoading ? (
              <Stack spacing={1.5}>
                {Array.from({ length: 3 }).map((_, index) => (
                  <Skeleton key={index} variant="rounded" height={72} />
                ))}
              </Stack>
            ) : null}

            {!usersQuery.isLoading && (usersQuery.data ?? []).length === 0 ? (
              <Alert severity="info">No users found.</Alert>
            ) : null}

            {!usersQuery.isLoading && (usersQuery.data ?? []).length > 0 ? (
              <Stack spacing={1.25}>
                {(usersQuery.data ?? []).map((user) => (
                  <Card key={user.id} variant="outlined">
                    <CardContent>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1,
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle1">{user.name ?? 'Unnamed user'}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {user.email ?? 'N/A'}
                          </Typography>
                        </Box>
                        <Chip size="small" label={user.role ?? 'N/A'} />
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            ) : null}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
