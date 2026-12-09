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
  Typography,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { listCinemas, listMovies, listRooms } from '../../movies/api/moviesApi'
import { listShowtimes } from '../../reservations/api/reservationsApi'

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

export function HomePage() {
  const nowMs = Date.now()
  const { isAuthenticated } = useAuth()

  const moviesQuery = useQuery({
    queryKey: ['movies', 'home'],
    queryFn: () => listMovies(),
  })

  const showtimesQuery = useQuery({
    queryKey: ['showtimes', 'home'],
    queryFn: listShowtimes,
  })

  const roomsQuery = useQuery({
    queryKey: ['rooms', 'home'],
    queryFn: listRooms,
  })

  const cinemasQuery = useQuery({
    queryKey: ['cinemas', 'home'],
    queryFn: listCinemas,
  })

  const featuredMovies = useMemo(() => {
    return (moviesQuery.data ?? []).slice(0, 6)
  }, [moviesQuery.data])

  const moviesById = useMemo(() => {
    return new Map((moviesQuery.data ?? []).map((movie) => [movie.id, movie]))
  }, [moviesQuery.data])

  const roomsById = useMemo(() => {
    return new Map((roomsQuery.data ?? []).map((room) => [room.id, room]))
  }, [roomsQuery.data])

  const cinemasById = useMemo(() => {
    return new Map((cinemasQuery.data ?? []).map((cinema) => [cinema.id, cinema]))
  }, [cinemasQuery.data])

  const upcomingShowtimes = useMemo(() => {
    return [...(showtimesQuery.data ?? [])]
      .filter((showtime) => {
        if (!showtime.startTime) {
          return false
        }

        const startMs = new Date(showtime.startTime).getTime()
        return Number.isFinite(startMs) && startMs > nowMs
      })
      .sort((a, b) => {
        const timeA = new Date(a.startTime ?? '').getTime()
        const timeB = new Date(b.startTime ?? '').getTime()
        return timeA - timeB
      })
      .slice(0, 8)
  }, [nowMs, showtimesQuery.data])

  const sessionsError = showtimesQuery.error ?? roomsQuery.error ?? cinemasQuery.error

  const getVenueLabel = (roomId: number | undefined) => {
    const room = roomsById.get(roomId)
    const cinema = cinemasById.get(room?.cinemaId)

    const cinemaLabel = cinema?.name ?? (room?.cinemaId ? `Cinema #${room.cinemaId}` : 'Cinema N/A')
    const roomLabel = room?.number ?? roomId ?? 'N/A'

    return `${cinemaLabel} - Room ${roomLabel}`
  }

  return (
    <Stack spacing={4}>
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h3" component="h1">
              Book your next movie night in seconds
            </Typography>
            <Typography color="text.secondary">
              Browse movies, pick a session, and reserve your seats online. To complete a reservation, you need to be
              signed in.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
              <Button component={RouterLink} to="/movies" variant="contained">
                View movies
              </Button>
              {!isAuthenticated ? (
                <Button component={RouterLink} to="/login" variant="outlined">
                  Sign in to reserve
                </Button>
              ) : null}
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          Featured movies
        </Typography>

        {moviesQuery.isLoading ? (
          <Stack spacing={1.5}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={88} />
            ))}
          </Stack>
        ) : null}

        {moviesQuery.isError ? (
          <Alert severity="error">{getApiErrorMessage(moviesQuery.error, 'Could not load featured movies.')}</Alert>
        ) : null}

        {!moviesQuery.isLoading && !moviesQuery.isError && featuredMovies.length === 0 ? (
          <Alert severity="info">No movies available at the moment.</Alert>
        ) : null}

        {!moviesQuery.isLoading && !moviesQuery.isError && featuredMovies.length > 0 ? (
          <Stack spacing={1.25}>
            {featuredMovies.map((movie) => (
              <Card key={movie.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="h6">{movie.title ?? 'Untitled movie'}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {movie.description ?? 'No description available for this movie.'}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                      <Chip size="small" label={movie.genre ?? 'Unknown genre'} variant="outlined" />
                      <Button component={RouterLink} to={`/movies/${movie.id}`} size="small" variant="text">
                        View details
                      </Button>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        ) : null}
      </Stack>

      <Divider />

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          Upcoming sessions
        </Typography>

        {showtimesQuery.isLoading ? (
          <Stack spacing={1.5}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={88} />
            ))}
          </Stack>
        ) : null}

        {sessionsError ? <Alert severity="error">{getApiErrorMessage(sessionsError, 'Could not load sessions.')}</Alert> : null}

        {!showtimesQuery.isLoading && !sessionsError && upcomingShowtimes.length === 0 ? (
          <Alert severity="info">No upcoming sessions available right now.</Alert>
        ) : null}

        {!showtimesQuery.isLoading && !sessionsError && upcomingShowtimes.length > 0 ? (
          <Stack spacing={1.25}>
            {upcomingShowtimes.map((showtime) => {
              const movieTitle = moviesById.get(showtime.movieId)?.title ?? `Movie #${showtime.movieId ?? 'N/A'}`
              const hasShowtimeId = typeof showtime.id === 'number'

              return (
                <Card key={`${showtime.id ?? movieTitle}-${showtime.startTime ?? 'time'}`} variant="outlined">
                  <CardContent>
                    <Stack spacing={1}>
                      <Typography variant="subtitle1">{movieTitle}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {formatDateTime(showtime.startTime)}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getVenueLabel(showtime.roomId)}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
                        <Typography variant="body2">Price: {formatPrice(showtime.price)}</Typography>
                        <Button
                          component={RouterLink}
                          to={hasShowtimeId ? `/showtimes/${showtime.id}/reserve` : '/movies'}
                          size="small"
                          variant="contained"
                          disabled={!hasShowtimeId}
                        >
                          Reserve seats
                        </Button>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              )
            })}
          </Stack>
        ) : null}
      </Stack>

      <Divider />

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          How it works
        </Typography>

        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">1. Choose a movie</Typography>
              <Typography variant="body2" color="text.secondary">
                Explore current titles and open the one you want to watch.
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">2. Pick your session</Typography>
              <Typography variant="body2" color="text.secondary">
                Select the date, time, and room that best fits your schedule.
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">3. Reserve seats</Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in, choose your seats, and confirm the reservation.
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          Why book with us
        </Typography>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">Fast checkout</Typography>
              <Typography variant="body2" color="text.secondary">
                Reserve in a few clicks with a clean and direct flow.
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">Reliable seat availability</Typography>
              <Typography variant="body2" color="text.secondary">
                See seats and session options updated with current data.
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined" sx={{ flex: 1 }}>
            <CardContent>
              <Typography variant="subtitle1">Clear reservation history</Typography>
              <Typography variant="body2" color="text.secondary">
                Keep track of your bookings in one place.
              </Typography>
            </CardContent>
          </Card>
        </Stack>
      </Stack>
    </Stack>
  )
}
