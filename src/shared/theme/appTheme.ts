import { createTheme } from '@mui/material/styles'

export const appTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#c084fc',
    },
    background: {
      default: '#0f1115',
      paper: '#171a21',
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: 'Roboto, system-ui, -apple-system, Segoe UI, sans-serif',
  },
})
