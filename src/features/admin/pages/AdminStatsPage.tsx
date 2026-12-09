import { Alert, Card, CardContent, Stack, Typography } from '@mui/material'

export function AdminStatsPage() {
  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">
        Admin statistics
      </Typography>

      <Typography color="text.secondary">
        This area is intentionally marked as coming soon until dedicated backend endpoints are
        available.
      </Typography>

      <Card variant="outlined">
        <CardContent>
          <Alert severity="info">
            Planned metrics: occupancy rate, reservations by status, revenue by period, and top
            movies.
          </Alert>
        </CardContent>
      </Card>
    </Stack>
  )
}
