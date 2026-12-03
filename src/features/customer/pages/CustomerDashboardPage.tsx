import { Alert, Button, Stack, Typography } from '@mui/material'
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
      <Button component={RouterLink} to="/movies" variant="contained" sx={{ width: 'fit-content' }}>
        Open catalog
      </Button>
    </Stack>
  )
}

