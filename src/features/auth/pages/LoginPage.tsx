import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getDefaultRouteByRole } from '../utils/getDefaultRouteByRole'
import { loginSchema, type LoginFormValues } from '../validation/authSchemas'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'

type LoginRouteState = {
  from?: {
    pathname?: string
  }
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)

    try {
      const session = await login(values)
      const state = location.state as LoginRouteState | null
      const returnPath = state?.from?.pathname
      const fallbackPath = getDefaultRouteByRole(session.role)

      navigate(returnPath || fallbackPath, { replace: true })
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Could not sign in with these credentials'))
    }
  })

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto' }}>
      <Paper sx={{ p: 4 }}>
        <Stack component="form" spacing={2} onSubmit={onSubmit} noValidate>
          <Typography variant="h4" component="h1">
            Sign in
          </Typography>
          <Typography color="text.secondary">Use your account to continue.</Typography>

          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            {...register('email')}
          />

          <TextField
            label="Password"
            type="password"
            autoComplete="current-password"
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>

          <Typography variant="body2" color="text.secondary">
            No account yet?{' '}
            <Link
              component={RouterLink}
              to="/register"
              sx={{ color: 'primary.main', fontWeight: 600 }}
            >
              Create one
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  )
}
