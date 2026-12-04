import LocalMoviesIcon from '@mui/icons-material/LocalMovies'
import { AppBar, Box, Button, Chip, Container, Toolbar, Typography } from '@mui/material'
import type { PropsWithChildren } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { getDefaultRouteByRole } from '../../features/auth/utils/getDefaultRouteByRole'

export function AppLayout({ children }: PropsWithChildren) {
  const navigate = useNavigate()
  const { isAuthenticated, logout, session } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar sx={{ borderBottom: 1, borderColor: 'divider', justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocalMoviesIcon />
            <Typography
              variant="h6"
              component={RouterLink}
              to="/"
              sx={{ fontWeight: 700, textDecoration: 'none', color: 'inherit' }}
            >
              Cinema Booking System
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isAuthenticated && session ? (
              <>
                <Chip size="small" label={session.role} color="primary" />
                <Button component={RouterLink} to={getDefaultRouteByRole(session.role)} color="inherit">
                  Dashboard
                </Button>
                <Button component={RouterLink} to="/movies" color="inherit">
                  Catalog
                </Button>
                {session.role === 'CUSTOMER' ? (
                  <Button component={RouterLink} to="/customer/reservations" color="inherit">
                    My reservations
                  </Button>
                ) : null}
                {session.role === 'ADMIN' ? (
                  <Button component={RouterLink} to="/admin/manage" color="inherit">
                    Admin
                  </Button>
                ) : null}
                <Button component={RouterLink} to="/profile" color="inherit">
                  Profile
                </Button>
                <Button onClick={handleLogout} color="inherit">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/login" color="inherit">
                  Login
                </Button>
                <Button component={RouterLink} to="/register" variant="contained">
                  Register
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      <Container component="main" maxWidth="lg" sx={{ py: 4, flex: 1 }}>
        {children}
      </Container>

      <Box
        component="footer"
        sx={{
          py: 2,
          borderTop: 1,
          borderColor: 'divider',
          textAlign: 'center',
          color: 'text.secondary',
        }}
      >
        <Typography variant="body2">Cinema Booking System UI</Typography>
      </Box>
    </Box>
  )
}
