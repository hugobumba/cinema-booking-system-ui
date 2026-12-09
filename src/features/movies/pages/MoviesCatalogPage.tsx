import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { listMovies } from '../api/moviesApi'
import { MOVIE_GENRES, type MovieGenre } from '../types/movieTypes'

function formatGenreLabel(genre: string | undefined) {
  if (!genre) {
    return 'Unknown'
  }

  return genre
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function MoviesCatalogPage() {
  const [genreFilter, setGenreFilter] = useState<MovieGenre | 'ALL'>('ALL')
  const [brokenPosterMovieIds, setBrokenPosterMovieIds] = useState<number[]>([])

  const moviesQuery = useQuery({
    queryKey: ['movies'],
    queryFn: listMovies,
  })

  const filteredMovies = useMemo(() => {
    const allMovies = moviesQuery.data ?? []
    if (genreFilter === 'ALL') {
      return allMovies
    }

    return allMovies.filter((movie) => movie.genre === genreFilter)
  }, [genreFilter, moviesQuery.data])

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 2,
          justifyContent: 'space-between',
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            Movies
          </Typography>
          <Typography color="text.secondary">
            Browse available movies and open one to view sessions.
          </Typography>
        </Box>

        <FormControl sx={{ minWidth: 220 }} size="small">
          <InputLabel id="movie-genre-filter-label">Genre</InputLabel>
          <Select
            labelId="movie-genre-filter-label"
            value={genreFilter}
            label="Genre"
            onChange={(event) => setGenreFilter(event.target.value as MovieGenre | 'ALL')}
          >
            <MenuItem value="ALL">All genres</MenuItem>
            {MOVIE_GENRES.map((genre) => (
              <MenuItem key={genre} value={genre}>
                {formatGenreLabel(genre)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {moviesQuery.isLoading ? (
        <Grid container spacing={2}>
          {Array.from({ length: 6 }).map((_, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <Skeleton variant="rectangular" height={280} />
                <CardContent>
                  <Skeleton variant="text" width="70%" />
                  <Skeleton variant="text" width="100%" />
                  <Skeleton variant="text" width="85%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : null}

      {moviesQuery.isError ? (
        <Alert severity="error">
          {getApiErrorMessage(moviesQuery.error, 'Could not load movies right now.')}
        </Alert>
      ) : null}

      {!moviesQuery.isLoading && !moviesQuery.isError && filteredMovies.length === 0 ? (
        <Alert severity="info">No movies found for the selected filter.</Alert>
      ) : null}

      {!moviesQuery.isLoading && !moviesQuery.isError && filteredMovies.length > 0 ? (
        <Grid container spacing={2}>
          {filteredMovies.map((movie) => (
            <Grid key={movie.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardActionArea component={RouterLink} to={`/movies/${movie.id}`}>
                  {movie.posterUrl ? (
                    typeof movie.id === 'number' && brokenPosterMovieIds.includes(movie.id) ? (
                      <Box
                        sx={{
                          height: 280,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: 'action.hover',
                        }}
                      >
                        <Typography color="text.secondary">No poster</Typography>
                      </Box>
                    ) : (
                      <CardMedia
                        component="img"
                        height="280"
                        image={movie.posterUrl}
                        alt={movie.title ?? 'Movie poster'}
                        onError={() => {
                          if (typeof movie.id !== 'number') {
                            return
                          }

                          setBrokenPosterMovieIds((current) => {
                            if (current.includes(movie.id as number)) {
                              return current
                            }

                            return [...current, movie.id as number]
                          })
                        }}
                      />
                    )
                  ) : (
                    <Box
                      sx={{
                        height: 280,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: 'action.hover',
                      }}
                    >
                      <Typography color="text.secondary">No poster</Typography>
                    </Box>
                  )}

                  <CardContent>
                    <Stack spacing={1.5}>
                      <Typography variant="h6" component="h2">
                        {movie.title ?? 'Untitled movie'}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" sx={{ minHeight: 40 }}>
                        {movie.description ?? 'No description available.'}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip size="small" label={formatGenreLabel(movie.genre)} />
                        <Chip
                          size="small"
                          label={`${movie.durationInMinutes ?? '?'} min`}
                          variant="outlined"
                        />
                      </Box>
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : null}
    </Stack>
  )
}
