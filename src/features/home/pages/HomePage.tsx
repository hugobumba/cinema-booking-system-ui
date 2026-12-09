import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import ConfirmationNumberOutlinedIcon from '@mui/icons-material/ConfirmationNumberOutlined'
import EventSeatOutlinedIcon from '@mui/icons-material/EventSeatOutlined'
import LocalMoviesOutlinedIcon from '@mui/icons-material/LocalMoviesOutlined'
import TheaterComedyOutlinedIcon from '@mui/icons-material/TheaterComedyOutlined'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useAuth } from '../../auth/hooks/useAuth'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { useNowMs } from '../../../shared/hooks/useNowMs'
import { listCinemas, listMovies, listRooms } from '../../movies/api/moviesApi'
import { listShowtimes } from '../../reservations/api/reservationsApi'

export function HomePage() {
  const nowMs = useNowMs(30_000)
  const { isAuthenticated } = useAuth()

  const moviesQuery = useQuery({
    queryKey: ['movies', 'home'],
    queryFn: () => listMovies(),
  })

  const showtimesQuery = useQuery({
    queryKey: ['showtimes', 'home'],
    queryFn: listShowtimes,
    refetchInterval: 60_000,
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
    return (moviesQuery.data ?? []).slice(0, 3)
  }, [moviesQuery.data])
  useMemo(() => {
    return new Map((moviesQuery.data ?? []).map((movie) => [movie.id, movie]))
  }, [moviesQuery.data])
  useMemo(() => {
    return new Map((roomsQuery.data ?? []).map((room) => [room.id, room]))
  }, [roomsQuery.data])
  useMemo(() => {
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
  useMemo(() => {
    const now = new Date(nowMs)
    return upcomingShowtimes.filter((showtime) => {
      if (!showtime.startTime) {
        return false
      }

      const start = new Date(showtime.startTime)
      return (
        start.getFullYear() === now.getFullYear() &&
        start.getMonth() === now.getMonth() &&
        start.getDate() === now.getDate()
      )
    }).length
  }, [nowMs, upcomingShowtimes])
  return (
    <Stack spacing={4.5}>
      <Card
        variant="outlined"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          minHeight: 300,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          borderColor: 'rgba(255,255,255,0.12)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 }, height: '100%' }}>
          <Stack spacing={2.25} sx={{ maxWidth: 720 }}>
            <Chip
              icon={<TheaterComedyOutlinedIcon />}
              label="Now in cinemas"
              sx={{ width: 'fit-content' }}
            />
            <Typography variant="h3" component="h1" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
              Your next movie night starts here
            </Typography>
            <Typography sx={{ color: 'rgba(255,255,255,0.84)', maxWidth: 640 }}>
              Discover what is playing, find the best session, and reserve your seats in seconds.
              Reservation checkout requires sign-in.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap', pt: 0.5 }}>
              <Button component={RouterLink} to="/movies" variant="contained" size="large">
                Browse movies
              </Button>
              {!isAuthenticated ? (
                <Button component={RouterLink} to="/login" variant="outlined" size="large">
                  Sign in to reserve
                </Button>
              ) : null}
            </Box>
          </Stack>
        </CardContent>
      </Card>

      <Stack spacing={2}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
            Featured movies
          </Typography>
          <Button component={RouterLink} to="/movies" size="small">
            View full catalog
          </Button>
        </Box>

        {moviesQuery.isLoading ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 1.5,
            }}
          >
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={280} />
            ))}
          </Box>
        ) : null}

        {moviesQuery.isError ? (
          <Alert severity="error">
            {getApiErrorMessage(moviesQuery.error, 'Could not load featured movies.')}
          </Alert>
        ) : null}

        {!moviesQuery.isLoading && !moviesQuery.isError && featuredMovies.length === 0 ? (
          <Alert severity="info">No movies available at the moment.</Alert>
        ) : null}

        {!moviesQuery.isLoading && !moviesQuery.isError && featuredMovies.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
              gap: 1.5,
            }}
          >
            {featuredMovies.map((movie) => {
              const hasMovieId = typeof movie.id === 'number'

              return (
                <Card
                  key={movie.id ?? movie.title}
                  variant="outlined"
                  sx={{ display: 'flex', flexDirection: 'column' }}
                >
                  {movie.posterUrl ? (
                    <CardMedia
                      component="img"
                      image={movie.posterUrl}
                      alt={movie.title ?? 'Movie poster'}
                      sx={{ height: 190 }}
                    />
                  ) : (
                    <Box
                      sx={{
                        height: 190,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'rgba(255,255,255,0.04)',
                        borderBottom: 1,
                        borderColor: 'divider',
                      }}
                    >
                      <LocalMoviesOutlinedIcon sx={{ fontSize: 42, color: 'text.secondary' }} />
                    </Box>
                  )}

                  <CardContent
                    sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, flex: 1 }}
                  >
                    <Typography variant="h6">{movie.title ?? 'Untitled movie'}</Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        minHeight: 44,
                        display: '-webkit-box',
                        overflow: 'hidden',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {movie.description ?? 'No description available for this movie.'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                      <Chip
                        size="small"
                        label={movie.genre ?? 'Unknown genre'}
                        variant="outlined"
                      />
                      <Chip
                        size="small"
                        label={`${movie.durationInMinutes ?? '?'} min`}
                        variant="outlined"
                      />
                    </Box>
                    <Box sx={{ mt: 'auto', pt: 0.5 }}>
                      <Button
                        component={RouterLink}
                        to={hasMovieId ? `/movies/${movie.id}` : '/movies'}
                        size="small"
                        variant="text"
                        disabled={!hasMovieId}
                      >
                        View details
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              )
            })}
          </Box>
        ) : null}
      </Stack>

      <Stack spacing={2}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 600 }}>
          Cinema experience, streamlined
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 1.5,
          }}
        >
          <Card variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
            <CardContent>
              <Stack spacing={1.2}>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    width: 34,
                    height: 34,
                  }}
                >
                  <LocalMoviesOutlinedIcon fontSize="small" />
                </Avatar>
                <Typography variant="subtitle1">Smart discovery</Typography>
                <Typography variant="body2" color="text.secondary">
                  Browse current releases and session availability from one clean interface.
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
            <CardContent>
              <Stack spacing={1.2}>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    width: 34,
                    height: 34,
                  }}
                >
                  <EventSeatOutlinedIcon fontSize="small" />
                </Avatar>
                <Typography variant="subtitle1">Fast reservation flow</Typography>
                <Typography variant="body2" color="text.secondary">
                  Move from movie selection to seat booking quickly, with transparent pricing.
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined" sx={{ bgcolor: 'rgba(255,255,255,0.02)' }}>
            <CardContent>
              <Stack spacing={1.2}>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    width: 34,
                    height: 34,
                  }}
                >
                  <ConfirmationNumberOutlinedIcon fontSize="small" />
                </Avatar>
                <Typography variant="subtitle1">Always in control</Typography>
                <Typography variant="body2" color="text.secondary">
                  Keep your reservations organized in your account and manage them whenever needed.
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Box>
      </Stack>
    </Stack>
  )
}
