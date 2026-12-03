import { Alert, Stack, Typography } from '@mui/material'

export function HomePage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">
        Frontend em preparação
      </Typography>
      <Typography color="text.secondary">
        A base da aplicação está pronta para integrar autenticação, filmes, salas, sessões e reservas.
      </Typography>
      <Alert severity="info">
        Configure <code>VITE_API_URL</code> para apontar para a API antes de consumir endpoints.
      </Alert>
    </Stack>
  )
}
