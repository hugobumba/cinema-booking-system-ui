import { Alert, Stack, Typography } from '@mui/material'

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
    </Stack>
  )
}

