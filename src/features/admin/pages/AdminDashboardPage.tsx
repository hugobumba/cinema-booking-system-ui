import { Alert, Button, Stack, Typography } from '@mui/material'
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
      <Button component={RouterLink} to="/movies" variant="contained" sx={{ width: 'fit-content' }}>
        Open catalog
      </Button>
    </Stack>
  )
}

