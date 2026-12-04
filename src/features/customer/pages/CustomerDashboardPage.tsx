import { Alert, Box, Button, Stack, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'

export function CustomerDashboardPage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">
        Customer area
      </Typography>
      <Typography color="text.secondary">
        This page is restricted to users with the CUSTOMER role.
      </Typography>
      <Alert severity="success">You are authenticated as a customer.</Alert>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
        <Button component={RouterLink} to="/movies" variant="contained">
          Open catalog
        </Button>
        <Button component={RouterLink} to="/customer/reservations" variant="outlined">
          My reservations
        </Button>
        <Button component={RouterLink} to="/profile" variant="outlined">
          Profile
        </Button>
      </Box>
    </Stack>
  )
}

