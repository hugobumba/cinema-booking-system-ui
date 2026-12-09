import {Button, Stack, Typography} from '@mui/material'
import {Link as RouterLink} from "react-router";

export function HomePage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">
        Página inicial em preparação
      </Typography>
      <Typography color="text.secondary">
        Enquanto aguarda veja os filmes que estão em cartaz e reserve seu ingresso.
      </Typography>
      <Button component={RouterLink} to="/movies" variant="contained">
        Open catalog
      </Button>
    </Stack>
  )
}
