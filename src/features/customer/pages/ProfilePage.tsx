import { Alert, Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import { useAuth } from '../../auth/hooks/useAuth'

export function ProfilePage() {
  const { session } = useAuth()

  if (!session) {
    return <Alert severity="warning">Profile data is unavailable.</Alert>
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Profile
      </Typography>

      <Typography color="text.secondary">Basic account information from your current authenticated session.</Typography>

      <Card variant="outlined">
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="body2" color="text.secondary">
              User ID
            </Typography>
            <Typography variant="subtitle1">{session.userId}</Typography>

            <Typography variant="body2" color="text.secondary">
              Email
            </Typography>
            <Typography variant="subtitle1">{session.email}</Typography>

            <Typography variant="body2" color="text.secondary">
              Role
            </Typography>
            <Chip size="small" label={session.role} color="primary" sx={{ width: 'fit-content' }} />
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  )
}

