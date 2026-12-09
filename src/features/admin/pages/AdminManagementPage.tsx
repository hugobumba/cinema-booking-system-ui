import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { MOVIE_GENRES } from '../../movies/types/movieTypes'
import {
  createCinema,
  createMovie,
  createRoom,
  createSeat,
  createShowtime,
  deleteCinema,
  deleteMovie,
  deleteRoom,
  deleteSeat,
  deleteShowtime,
  listCinemas,
  listMovies,
  listRooms,
  listSeats,
  listShowtimes,
} from '../api/adminApi'

const AGE_RATINGS = ['ALL', 'AGE_6', 'AGE_12', 'AGE_16', 'AGE_18'] as const
const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F'] as const

function asDateTimePayload(value: string) {
  if (value.length === 16) {
    return `${value}:00`
  }
  return value
}

export function AdminManagementPage() {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const cinemasQuery = useQuery({ queryKey: ['admin', 'cinemas'], queryFn: listCinemas })
  const roomsQuery = useQuery({ queryKey: ['admin', 'rooms'], queryFn: listRooms })
  const seatsQuery = useQuery({ queryKey: ['admin', 'seats'], queryFn: () => listSeats() })
  const moviesQuery = useQuery({ queryKey: ['admin', 'movies'], queryFn: listMovies })
  const showtimesQuery = useQuery({ queryKey: ['admin', 'showtimes'], queryFn: listShowtimes })

  const [cinemaForm, setCinemaForm] = useState({ name: '', location: '' })
  const [roomForm, setRoomForm] = useState({ number: '', cinemaId: '' })
  const [seatForm, setSeatForm] = useState({ roomId: '', seatRow: 'A', seatNumber: '' })
  const [movieForm, setMovieForm] = useState({
    title: '',
    description: '',
    posterUrl: '',
    genre: 'ACTION',
    durationInMinutes: '120',
    ageRating: 'ALL',
  })
  const [showtimeForm, setShowtimeForm] = useState({
    roomId: '',
    movieId: '',
    startTime: '',
    price: '10',
  })

  const refreshManagementQueries = () => {
    queryClient.invalidateQueries({ queryKey: ['admin', 'cinemas'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'rooms'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'seats'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'movies'] })
    queryClient.invalidateQueries({ queryKey: ['admin', 'showtimes'] })
  }

  const createCinemaMutation = useMutation({
    mutationFn: createCinema,
    onSuccess: () => {
      setCinemaForm({ name: '', location: '' })
      setFormError(null)
      refreshManagementQueries()
    },
    onError: (error) => setFormError(getApiErrorMessage(error, 'Could not create cinema.')),
  })

  const createRoomMutation = useMutation({
    mutationFn: createRoom,
    onSuccess: () => {
      setRoomForm({ number: '', cinemaId: '' })
      setFormError(null)
      refreshManagementQueries()
    },
    onError: (error) => setFormError(getApiErrorMessage(error, 'Could not create room.')),
  })

  const createSeatMutation = useMutation({
    mutationFn: createSeat,
    onSuccess: () => {
      setSeatForm({ roomId: '', seatRow: 'A', seatNumber: '' })
      setFormError(null)
      refreshManagementQueries()
    },
    onError: (error) => setFormError(getApiErrorMessage(error, 'Could not create seat.')),
  })

  const createMovieMutation = useMutation({
    mutationFn: createMovie,
    onSuccess: () => {
      setMovieForm({
        title: '',
        description: '',
        posterUrl: '',
        genre: 'ACTION',
        durationInMinutes: '120',
        ageRating: 'ALL',
      })
      setFormError(null)
      refreshManagementQueries()
    },
    onError: (error) => setFormError(getApiErrorMessage(error, 'Could not create movie.')),
  })

  const createShowtimeMutation = useMutation({
    mutationFn: createShowtime,
    onSuccess: () => {
      setShowtimeForm({ roomId: '', movieId: '', startTime: '', price: '10' })
      setFormError(null)
      refreshManagementQueries()
    },
    onError: (error) => setFormError(getApiErrorMessage(error, 'Could not create showtime.')),
  })

  const deleteCinemaMutation = useMutation({
    mutationFn: deleteCinema,
    onSuccess: () => {
      setDeleteError(null)
      refreshManagementQueries()
    },
    onError: (error) => setDeleteError(getApiErrorMessage(error, 'Could not delete cinema.')),
  })
  const deleteRoomMutation = useMutation({
    mutationFn: deleteRoom,
    onSuccess: () => {
      setDeleteError(null)
      refreshManagementQueries()
    },
    onError: (error) => setDeleteError(getApiErrorMessage(error, 'Could not delete room.')),
  })
  const deleteSeatMutation = useMutation({
    mutationFn: deleteSeat,
    onSuccess: () => {
      setDeleteError(null)
      refreshManagementQueries()
    },
    onError: (error) => setDeleteError(getApiErrorMessage(error, 'Could not delete seat.')),
  })
  const deleteMovieMutation = useMutation({
    mutationFn: deleteMovie,
    onSuccess: () => {
      setDeleteError(null)
      refreshManagementQueries()
    },
    onError: (error) => setDeleteError(getApiErrorMessage(error, 'Could not delete movie.')),
  })
  const deleteShowtimeMutation = useMutation({
    mutationFn: deleteShowtime,
    onSuccess: () => {
      setDeleteError(null)
      refreshManagementQueries()
    },
    onError: (error) => setDeleteError(getApiErrorMessage(error, 'Could not delete showtime.')),
  })

  const queryError =
    cinemasQuery.error ??
    roomsQuery.error ??
    seatsQuery.error ??
    moviesQuery.error ??
    showtimesQuery.error

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Admin management
      </Typography>

      <Typography color="text.secondary">
        Manage cinemas, rooms, seats, movies, and sessions from one place.
      </Typography>

      {queryError ? (
        <Alert severity="error">
          {getApiErrorMessage(queryError, 'Could not load management data.')}
        </Alert>
      ) : null}
      {formError ? <Alert severity="error">{formError}</Alert> : null}
      {deleteError ? <Alert severity="error">{deleteError}</Alert> : null}

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Cinemas</Typography>

            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <TextField
                label="Name"
                size="small"
                value={cinemaForm.name}
                onChange={(event) =>
                  setCinemaForm((current) => ({ ...current, name: event.target.value }))
                }
              />
              <TextField
                label="Location"
                size="small"
                value={cinemaForm.location}
                onChange={(event) =>
                  setCinemaForm((current) => ({ ...current, location: event.target.value }))
                }
              />
              <Button
                variant="contained"
                onClick={() => createCinemaMutation.mutate(cinemaForm)}
                disabled={
                  !cinemaForm.name || !cinemaForm.location || createCinemaMutation.isPending
                }
              >
                Add cinema
              </Button>
            </Stack>

            <Stack spacing={1}>
              {(cinemasQuery.data ?? []).map((cinema) => (
                <Box
                  key={cinema.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography>
                    {cinema.name} - {cinema.location}
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof cinema.id !== 'number') {
                        return
                      }

                      if (window.confirm(`Delete cinema ${cinema.id}?`)) {
                        deleteCinemaMutation.mutate(cinema.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Rooms</Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <TextField
                label="Number"
                size="small"
                value={roomForm.number}
                onChange={(event) =>
                  setRoomForm((current) => ({ ...current, number: event.target.value }))
                }
              />
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel id="room-cinema-id-label">Cinema</InputLabel>
                <Select
                  labelId="room-cinema-id-label"
                  value={roomForm.cinemaId}
                  label="Cinema"
                  onChange={(event) =>
                    setRoomForm((current) => ({ ...current, cinemaId: event.target.value }))
                  }
                >
                  {(cinemasQuery.data ?? []).map((cinema) => (
                    <MenuItem key={cinema.id} value={String(cinema.id)}>
                      {cinema.id} - {cinema.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={() =>
                  createRoomMutation.mutate({
                    number: roomForm.number,
                    cinemaId: Number(roomForm.cinemaId),
                  })
                }
                disabled={!roomForm.number || !roomForm.cinemaId || createRoomMutation.isPending}
              >
                Add room
              </Button>
            </Stack>

            <Stack spacing={1}>
              {(roomsQuery.data ?? []).map((room) => (
                <Box
                  key={room.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography>
                    Room {room.number} - Cinema {room.cinemaId}
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof room.id !== 'number') {
                        return
                      }

                      if (window.confirm(`Delete room ${room.id}?`)) {
                        deleteRoomMutation.mutate(room.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Seats</Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <FormControl size="small" sx={{ minWidth: 200 }}>
                <InputLabel id="seat-room-id-label">Room</InputLabel>
                <Select
                  labelId="seat-room-id-label"
                  value={seatForm.roomId}
                  label="Room"
                  onChange={(event) =>
                    setSeatForm((current) => ({ ...current, roomId: event.target.value }))
                  }
                >
                  {(roomsQuery.data ?? []).map((room) => (
                    <MenuItem key={room.id} value={String(room.id)}>
                      {room.id} - Room {room.number} (Cinema {room.cinemaId})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 140 }}>
                <InputLabel id="seat-row-label">Row</InputLabel>
                <Select
                  labelId="seat-row-label"
                  value={seatForm.seatRow}
                  label="Row"
                  onChange={(event) =>
                    setSeatForm((current) => ({ ...current, seatRow: event.target.value }))
                  }
                >
                  {SEAT_ROWS.map((row) => (
                    <MenuItem key={row} value={row}>
                      {row}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Seat number"
                size="small"
                value={seatForm.seatNumber}
                onChange={(event) =>
                  setSeatForm((current) => ({ ...current, seatNumber: event.target.value }))
                }
              />
              <Button
                variant="contained"
                onClick={() =>
                  createSeatMutation.mutate({
                    roomId: Number(seatForm.roomId),
                    seatRow: seatForm.seatRow as 'A' | 'B' | 'C' | 'D' | 'E' | 'F',
                    seatNumber: seatForm.seatNumber,
                  })
                }
                disabled={!seatForm.roomId || !seatForm.seatNumber || createSeatMutation.isPending}
              >
                Add seat
              </Button>
            </Stack>

            <Stack spacing={1}>
              {(seatsQuery.data ?? []).map((seat) => (
                <Box
                  key={seat.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography>
                    Seat {seat.seatRow}
                    {seat.seatNumber} - Room {seat.roomId}
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof seat.id !== 'number') {
                        return
                      }

                      if (window.confirm(`Delete seat ${seat.id}?`)) {
                        deleteSeatMutation.mutate(seat.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Movies</Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <TextField
                label="Title"
                size="small"
                value={movieForm.title}
                onChange={(event) =>
                  setMovieForm((current) => ({ ...current, title: event.target.value }))
                }
              />
              <TextField
                label="Description"
                size="small"
                value={movieForm.description}
                onChange={(event) =>
                  setMovieForm((current) => ({ ...current, description: event.target.value }))
                }
              />
              <TextField
                label="Poster URL"
                size="small"
                value={movieForm.posterUrl}
                onChange={(event) =>
                  setMovieForm((current) => ({ ...current, posterUrl: event.target.value }))
                }
              />
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="movie-genre-label">Genre</InputLabel>
                <Select
                  labelId="movie-genre-label"
                  value={movieForm.genre}
                  label="Genre"
                  onChange={(event) =>
                    setMovieForm((current) => ({ ...current, genre: event.target.value }))
                  }
                >
                  {MOVIE_GENRES.map((genre) => (
                    <MenuItem key={genre} value={genre}>
                      {genre}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Duration (min)"
                size="small"
                type="number"
                value={movieForm.durationInMinutes}
                onChange={(event) =>
                  setMovieForm((current) => ({ ...current, durationInMinutes: event.target.value }))
                }
              />
              <FormControl size="small" sx={{ minWidth: 170 }}>
                <InputLabel id="movie-age-rating-label">Age rating</InputLabel>
                <Select
                  labelId="movie-age-rating-label"
                  value={movieForm.ageRating}
                  label="Age rating"
                  onChange={(event) =>
                    setMovieForm((current) => ({ ...current, ageRating: event.target.value }))
                  }
                >
                  {AGE_RATINGS.map((rating) => (
                    <MenuItem key={rating} value={rating}>
                      {rating}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={() =>
                  createMovieMutation.mutate({
                    title: movieForm.title,
                    description: movieForm.description,
                    posterUrl: movieForm.posterUrl || undefined,
                    genre: movieForm.genre as (typeof MOVIE_GENRES)[number],
                    durationInMinutes: Number(movieForm.durationInMinutes),
                    ageRating: movieForm.ageRating as (typeof AGE_RATINGS)[number],
                  })
                }
                disabled={
                  !movieForm.title || !movieForm.description || createMovieMutation.isPending
                }
              >
                Add movie
              </Button>
            </Stack>

            <Stack spacing={1}>
              {(moviesQuery.data ?? []).map((movie) => (
                <Box
                  key={movie.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography>
                    {movie.id} - {movie.title} ({movie.genre})
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof movie.id !== 'number') {
                        return
                      }

                      if (window.confirm(`Delete movie ${movie.id}?`)) {
                        deleteMovieMutation.mutate(movie.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h6">Showtimes</Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5}>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="showtime-room-id-label">Room</InputLabel>
                <Select
                  labelId="showtime-room-id-label"
                  value={showtimeForm.roomId}
                  label="Room"
                  onChange={(event) =>
                    setShowtimeForm((current) => ({ ...current, roomId: event.target.value }))
                  }
                >
                  {(roomsQuery.data ?? []).map((room) => (
                    <MenuItem key={room.id} value={String(room.id)}>
                      {room.id} - Room {room.number} (Cinema {room.cinemaId})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="showtime-movie-id-label">Movie</InputLabel>
                <Select
                  labelId="showtime-movie-id-label"
                  value={showtimeForm.movieId}
                  label="Movie"
                  onChange={(event) =>
                    setShowtimeForm((current) => ({ ...current, movieId: event.target.value }))
                  }
                >
                  {(moviesQuery.data ?? []).map((movie) => (
                    <MenuItem key={movie.id} value={String(movie.id)}>
                      {movie.id} - {movie.title}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <TextField
                label="Start time"
                size="small"
                type="datetime-local"
                value={showtimeForm.startTime}
                onChange={(event) =>
                  setShowtimeForm((current) => ({ ...current, startTime: event.target.value }))
                }
                slotProps={{ inputLabel: { shrink: true } }}
              />
              <TextField
                label="Price"
                size="small"
                type="number"
                value={showtimeForm.price}
                onChange={(event) =>
                  setShowtimeForm((current) => ({ ...current, price: event.target.value }))
                }
              />
              <Button
                variant="contained"
                onClick={() =>
                  createShowtimeMutation.mutate({
                    roomId: Number(showtimeForm.roomId),
                    movieId: Number(showtimeForm.movieId),
                    startTime: asDateTimePayload(showtimeForm.startTime),
                    price: Number(showtimeForm.price),
                  })
                }
                disabled={
                  !showtimeForm.roomId ||
                  !showtimeForm.movieId ||
                  !showtimeForm.startTime ||
                  createShowtimeMutation.isPending
                }
              >
                Add showtime
              </Button>
            </Stack>

            <Stack spacing={1}>
              {(showtimesQuery.data ?? []).map((showtime) => (
                <Box
                  key={showtime.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Typography>
                    Showtime {showtime.id} | Room {showtime.roomId} | Movie {showtime.movieId}
                  </Typography>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => {
                      if (typeof showtime.id !== 'number') {
                        return
                      }

                      if (window.confirm(`Delete showtime ${showtime.id}?`)) {
                        deleteShowtimeMutation.mutate(showtime.id)
                      }
                    }}
                  >
                    Delete
                  </Button>
                </Box>
              ))}
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}
