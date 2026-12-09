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
import { Link as RouterLink, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { useNowMs } from '../../../shared/hooks/useNowMs'
import { getMovieById, listCinemas, listRooms, listShowtimesByMovie } from '../api/moviesApi'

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

export function MovieDetailsPage() {
  const { movieId } = useParams<{ movieId: string }>()
  const nowMs = useNowMs(30_000)
  const parsedMovieId = Number(movieId)
  const hasValidMovieId = Number.isFinite(parsedMovieId) && parsedMovieId > 0

  const movieQuery = useQuery({
    queryKey: ['movie', parsedMovieId],
    queryFn: () => getMovieById(parsedMovieId),
    enabled: hasValidMovieId,
  })

  const showtimesQuery = useQuery({
    queryKey: ['showtimes', 'movie', parsedMovieId],
    queryFn: () => listShowtimesByMovie(parsedMovieId),
    enabled: hasValidMovieId,
    refetchInterval: 60_000,
  })

  const roomsQuery = useQuery({
    queryKey: ['rooms'],
    queryFn: listRooms,
  })

  const cinemasQuery = useQuery({
    queryKey: ['cinemas'],
    queryFn: listCinemas,
  })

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
  }, [nowMs, showtimesQuery.data])

  const roomsById = useMemo(() => {
    return new Map((roomsQuery.data ?? []).map((room) => [room.id, room]))
  }, [roomsQuery.data])

  const cinemasById = useMemo(() => {
    return new Map((cinemasQuery.data ?? []).map((cinema) => [cinema.id, cinema]))
  }, [cinemasQuery.data])

  const getShowtimeVenueLabel = (roomId: number | undefined) => {
    const room = roomsById.get(roomId)
    const cinema = cinemasById.get(room?.cinemaId)

    const cinemaLabel = cinema?.name ?? (room?.cinemaId ? `Cinema: ${room.cinemaId}` : 'Cinema N/A')
    const roomLabel = room?.number ?? roomId ?? 'N/A'

    return `${cinemaLabel} - Room ${roomLabel}`
  }

  if (!hasValidMovieId) {
    return <Alert severity="error">Invalid movie identifier.</Alert>
  }

  return (
    <Stack spacing={3}>
      <Button
        component={RouterLink}
        to="/movies"
        variant="text"
        sx={{ width: 'fit-content', px: 0 }}
      >
        Back to catalog
      </Button>

      {movieQuery.isLoading ? (
        <Stack spacing={2}>
          <Skeleton variant="text" width="40%" height={44} />
          <Skeleton variant="text" width="100%" />
          <Skeleton variant="text" width="85%" />
          <Skeleton variant="rounded" width={220} height={32} />
        </Stack>
      ) : null}

      {movieQuery.isError ? (
        <Alert severity="error">
          {getApiErrorMessage(movieQuery.error, 'Could not load movie details.')}
        </Alert>
      ) : null}

      {!movieQuery.isLoading && !movieQuery.isError && movieQuery.data ? (
        <Stack spacing={2}>
          <Typography variant="h4" component="h1">
            {movieQuery.data.title ?? 'Untitled movie'}
          </Typography>

          <Typography color="text.secondary">
            {movieQuery.data.description ?? 'No description available for this movie.'}
          </Typography>

          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Chip size="small" label={`Genre: ${movieQuery.data.genre ?? 'Unknown'}`} />
            <Chip
              size="small"
              label={`Duration: ${movieQuery.data.durationInMinutes ?? '?'} min`}
              variant="outlined"
            />
            <Chip
              size="small"
              label={`Rating: ${movieQuery.data.ageRating ?? 'N/A'}`}
              variant="outlined"
            />
          </Box>
        </Stack>
      ) : null}

      <Divider />

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          Sessions
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Session times are shown in your browser local timezone.
        </Typography>

        {showtimesQuery.isLoading ? (
          <Stack spacing={1.5}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={82} />
            ))}
          </Stack>
        ) : null}

        {showtimesQuery.isError ? (
          <Alert severity="error">
            {getApiErrorMessage(showtimesQuery.error, 'Could not load sessions for this movie.')}
          </Alert>
        ) : null}

        {!showtimesQuery.isLoading && !showtimesQuery.isError && upcomingShowtimes.length === 0 ? (
          <Alert severity="info">No upcoming sessions available for this movie.</Alert>
        ) : null}

        {!showtimesQuery.isLoading && !showtimesQuery.isError && upcomingShowtimes.length > 0 ? (
          <Stack spacing={1.5}>
            {upcomingShowtimes.map((showtime) => (
              <Card key={showtime.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="subtitle1">
                      {formatDateTime(showtime.startTime)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {getShowtimeVenueLabel(showtime.roomId)}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Price: {formatPrice(showtime.price)}
                    </Typography>
                    <Button
                      component={RouterLink}
                      to={`/showtimes/${showtime.id}/reserve`}
                      variant="contained"
                      size="small"
                      sx={{ width: 'fit-content', mt: 0.5 }}
                    >
                      Reserve seats
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        ) : null}
      </Stack>
    </Stack>
  )
}
