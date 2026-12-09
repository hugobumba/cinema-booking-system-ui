import { zodResolver } from '@hookform/resolvers/zod'
import { Alert, Box, Button, Link, Paper, Stack, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getDefaultRouteByRole } from '../utils/getDefaultRouteByRole'
import { getApiErrorMessage } from '../../../shared/api/getApiErrorMessage'
import { registerSchema, type RegisterFormValues } from '../validation/authSchemas'

export function RegisterPage() {
  const navigate = useNavigate()
  const { register: registerAccount } = useAuth()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  })

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null)

    try {
      const session = await registerAccount(values)
      navigate(getDefaultRouteByRole(session.role), { replace: true })
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Could not register this account'))
    }
  })

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto' }}>
      <Paper sx={{ p: 4 }}>
        <Stack component="form" spacing={2} onSubmit={onSubmit} noValidate>
          <Typography variant="h4" component="h1">
            Create account
          </Typography>
          <Typography color="text.secondary">Register to start reserving seats.</Typography>

          {formError ? <Alert severity="error">{formError}</Alert> : null}

          <TextField
            label="Name"
            autoComplete="name"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register('name')}
          />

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
            autoComplete="new-password"
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
            {...register('password')}
          />

          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>

          <Typography variant="body2" color="text.secondary">
            Already registered?{' '}
            <Link
              component={RouterLink}
              to="/login"
              sx={{ color: 'primary.main', fontWeight: 600 }}
            >
              Sign in
            </Link>
          </Typography>
        </Stack>
      </Paper>
    </Box>
  )
}
