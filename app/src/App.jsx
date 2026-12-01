import { HashRouter } from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GameProvider } from './game/GameContext';
import { AppRoutes } from './routes';
import { theme } from './theme';

/** Hash routing so deep links work on GitHub Pages without server rewrites. */
export function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ErrorBoundary>
        <GameProvider>
          <HashRouter>
            <AppRoutes />
          </HashRouter>
        </GameProvider>
      </ErrorBoundary>
    </ThemeProvider>
  );
}
