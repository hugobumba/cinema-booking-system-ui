import { Alert, Card, CardContent, Stack, Typography } from '@mui/material'

export function AdminStatsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Admin statistics
      </Typography>

      <Typography color="text.secondary">
        Statistics will appear here as soon as dedicated backend endpoints are available.
      </Typography>

      <Card variant="outlined">
        <CardContent>
          <Alert severity="info">
            Planned metrics: occupancy rate, reservations by status, revenue by period, and top movies.
          </Alert>
        </CardContent>
      </Card>
    </Stack>
  )
}

