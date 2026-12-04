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
import { Link as RouterLink, useParams } from 'react-router-dom'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { getMovieById, listShowtimesByMovie } from '../api/moviesApi'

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
  })

  if (!hasValidMovieId) {
    return <Alert severity="error">Invalid movie identifier.</Alert>
  }

  return (
    <Stack spacing={3}>
      <Button component={RouterLink} to="/movies" variant="text" sx={{ width: 'fit-content', px: 0 }}>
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
        <Alert severity="error">{getApiErrorMessage(movieQuery.error, 'Could not load movie details.')}</Alert>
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
            <Chip size="small" label={`Duration: ${movieQuery.data.durationInMinutes ?? '?'} min`} variant="outlined" />
            <Chip size="small" label={`Rating: ${movieQuery.data.ageRating ?? 'N/A'}`} variant="outlined" />
          </Box>
        </Stack>
      ) : null}

      <Divider />

      <Stack spacing={2}>
        <Typography variant="h5" component="h2">
          Sessions
        </Typography>

        {showtimesQuery.isLoading ? (
          <Stack spacing={1.5}>
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={82} />
            ))}
          </Stack>
        ) : null}

        {showtimesQuery.isError ? (
          <Alert severity="error">{getApiErrorMessage(showtimesQuery.error, 'Could not load sessions for this movie.')}</Alert>
        ) : null}

        {!showtimesQuery.isLoading && !showtimesQuery.isError && showtimesQuery.data?.length === 0 ? (
          <Alert severity="info">No sessions available for this movie yet.</Alert>
        ) : null}

        {!showtimesQuery.isLoading && !showtimesQuery.isError && showtimesQuery.data && showtimesQuery.data.length > 0 ? (
          <Stack spacing={1.5}>
            {showtimesQuery.data.map((showtime) => (
              <Card key={showtime.id} variant="outlined">
                <CardContent>
                  <Stack spacing={1}>
                    <Typography variant="subtitle1">{formatDateTime(showtime.startTime)}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Room #{showtime.roomId ?? 'N/A'}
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

