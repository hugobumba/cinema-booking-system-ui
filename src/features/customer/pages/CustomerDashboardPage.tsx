import { Alert, Stack, Typography } from '@mui/material'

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
    </Stack>
  )
}

