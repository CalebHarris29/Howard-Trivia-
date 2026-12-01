import { createTheme } from '@mui/material/styles';

// Howard blue #003A63, red #E51937, white. Contrast (WCAG AA): white on blue 11.8:1, red on white 4.6:1.
// Red is never used as text on blue (2.5:1); there it is decorative only.
export const HOWARD_BLUE = '#003A63';
export const HOWARD_RED = '#E51937';

export const theme = createTheme({
  palette: {
    primary: { main: HOWARD_BLUE, contrastText: '#FFFFFF' },
    secondary: { main: HOWARD_RED, contrastText: '#FFFFFF' },
    error: { main: '#B3132B' },
    success: { main: '#1B6E3A' },
    background: { default: '#F4F7FB', paper: '#FFFFFF' },
    text: { primary: '#1A2733', secondary: '#4A5A6A' },
  },
  typography: {
    fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    fontSize: 15,
    h1: { fontSize: '2.4rem', fontWeight: 800, color: HOWARD_BLUE },
    h2: { fontSize: '1.7rem', fontWeight: 700, color: HOWARD_BLUE },
    h3: { fontSize: '1.3rem', fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: false } },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCssBaseline: {
      styleOverrides: {
        // Visible keyboard focus everywhere.
        '*:focus-visible': { outline: `3px solid ${HOWARD_RED}`, outlineOffset: '2px' },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': { transition: 'none !important', animation: 'none !important' },
        },
      },
    },
  },
});
