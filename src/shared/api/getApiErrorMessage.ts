import { AxiosError } from 'axios'

type ErrorPayload = {
  message?: string
  fieldErrors?: Record<string, string>
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof AxiosError)) {
    return fallback
  }

  const data = error.response?.data as ErrorPayload | undefined

  if (data?.message) {
    return data.message
  }

  if (data?.fieldErrors) {
    const firstFieldError = Object.values(data.fieldErrors)[0]
    if (firstFieldError) {
      return firstFieldError
    }
  }

  return fallback
}

