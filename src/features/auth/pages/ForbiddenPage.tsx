import { Alert, Stack, Typography } from '@mui/material'

export function ForbiddenPage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">
        Access denied
      </Typography>
      <Typography color="text.secondary">
        Your account does not have permission to access this route.
      </Typography>
      <Alert severity="warning">Use a user account with the required role.</Alert>
    </Stack>
  )
}

