import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export function AdminDashboardPage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">
        Admin area
      </Typography>
      <Typography color="text.secondary">
        This page is restricted to users with the ADMIN role.
      </Typography>
      <Alert severity="success">You are authenticated as an administrator.</Alert>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/movies" variant="contained">
          Open catalog
        </Button>
        <Button component={RouterLink} to="/admin/manage" variant="outlined">
          Manage catalog
        </Button>
        <Button component={RouterLink} to="/admin/operations" variant="outlined">
          Reservations & users
        </Button>
        <Button component={RouterLink} to="/admin/stats" variant="outlined">
          Stats
        </Button>
        <Button component={RouterLink} to="/profile" variant="outlined">
          Profile
        </Button>
      </Box>
    </Stack>
  )
}

