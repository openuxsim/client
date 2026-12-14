// Step 5.2: the look. Google's dark theme, as in Gmail, Drive and Search in dark mode: flat greys,
// light text, Google blue for links and the main buttons, and pill-shaped buttons.

import { createTheme } from '@mui/material/styles'

// Google's dark-mode colours.
const GOOGLE = {
  background: '#202124', // the page
  surface: '#303134', // cards, menus, search boxes
  border: '#3c4043', // outlines and dividers
  text: '#e8eaed',
  textSecondary: '#9aa0a6',
  blue: '#8ab4f8', // links, main buttons, "running"
  green: '#81c995', // "done"
  yellow: '#fdd663', // warnings
  red: '#f28b82', // "failed"
}

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: GOOGLE.blue, contrastText: GOOGLE.background }, // blue buttons with dark text, as Google does
    info: { main: GOOGLE.blue }, // notices such as "a run is going on now"
    success: { main: GOOGLE.green },
    warning: { main: GOOGLE.yellow },
    error: { main: GOOGLE.red },
    background: { default: GOOGLE.background, paper: GOOGLE.surface },
    text: { primary: GOOGLE.text, secondary: GOOGLE.textSecondary },
    divider: GOOGLE.border,
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    button: { textTransform: 'none', fontWeight: 500, letterSpacing: '0.25px' }, // Google buttons are not in capitals
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCssBaseline: { styleOverrides: { a: { color: GOOGLE.blue } } }, // plain links in Google blue too
    // In dark mode MUI lightens raised surfaces with a white overlay; Google keeps its greys flat.
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } }, // pill-shaped
    },
    // MUI's standard dark-mode notices are near-black boxes; outlined ones sit on the page's own grey.
    MuiAlert: { defaultProps: { variant: 'outlined' } },
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { borderRadius: 12 } },
    },
  },
})
