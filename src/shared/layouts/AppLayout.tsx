import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import LocalMoviesIcon from '@mui/icons-material/LocalMovies'
import { AppBar, Box, Button, Container, Menu, MenuItem, Toolbar, Typography } from '@mui/material'
import { useState, type MouseEvent, type PropsWithChildren } from 'react'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../features/auth/hooks/useAuth'

export function AppLayout({ children }: PropsWithChildren) {
  const navigate = useNavigate()
  const { isAuthenticated, logout, session } = useAuth()
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null)

  const isCustomer = session?.role === 'CUSTOMER'
  const isAdmin = session?.role === 'ADMIN'
  const isUserMenuOpen = Boolean(userMenuAnchor)
  const userDisplayName = session?.email?.split('@')[0] ?? session?.email ?? 'User'

  const handleLogout = () => {
    setUserMenuAnchor(null)
    logout()
    navigate('/login', { replace: true })
  }

  const openUserMenu = (event: MouseEvent<HTMLButtonElement>) => {
    setUserMenuAnchor(event.currentTarget)
  }

  const closeUserMenu = () => {
    setUserMenuAnchor(null)
  }

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" color="transparent" elevation={0}>
        <Toolbar
          sx={{ borderBottom: 1, borderColor: 'divider', justifyContent: 'space-between', gap: 2 }}
        >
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
                {isCustomer ? (
                  <>
                    <Button component={RouterLink} to="/movies" color="inherit">
                      Movies
                    </Button>
                    <Button
                      color="inherit"
                      endIcon={<KeyboardArrowDownIcon />}
                      onClick={openUserMenu}
                    >
                      {userDisplayName}
                    </Button>
                    <Menu
                      anchorEl={userMenuAnchor}
                      open={isUserMenuOpen}
                      onClose={closeUserMenu}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem
                        component={RouterLink}
                        to="/customer/reservations"
                        onClick={closeUserMenu}
                      >
                        My reservations
                      </MenuItem>
                      <MenuItem component={RouterLink} to="/profile" onClick={closeUserMenu}>
                        Profile
                      </MenuItem>
                      <MenuItem onClick={handleLogout}>Logout</MenuItem>
                    </Menu>
                  </>
                ) : null}

                {isAdmin ? (
                  <>
                    <Button component={RouterLink} to="/movies" color="inherit">
                      Movies
                    </Button>
                    <Button
                      color="inherit"
                      endIcon={<KeyboardArrowDownIcon />}
                      onClick={openUserMenu}
                    >
                      {userDisplayName}
                    </Button>
                    <Menu
                      anchorEl={userMenuAnchor}
                      open={isUserMenuOpen}
                      onClose={closeUserMenu}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem component={RouterLink} to="/profile" onClick={closeUserMenu}>
                        Profile
                      </MenuItem>
                      <MenuItem component={RouterLink} to="/admin/manage" onClick={closeUserMenu}>
                        Dashboard
                      </MenuItem>
                      <MenuItem
                        component={RouterLink}
                        to="/admin/operations"
                        onClick={closeUserMenu}
                      >
                        Reservations & users
                      </MenuItem>
                      <MenuItem onClick={handleLogout}>Logout</MenuItem>
                    </Menu>
                  </>
                ) : null}
              </>
            ) : (
              <>
                <Button component={RouterLink} to="/movies" color="inherit">
                  Movies
                </Button>
                <Button component={RouterLink} to="/register" variant="outlined">
                  Register
                </Button>
                <Button component={RouterLink} to="/login" variant="contained">
                  Login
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
