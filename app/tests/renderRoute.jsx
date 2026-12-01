import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppRoutes } from '../src/routes';
import { GameProvider } from '../src/game/GameContext';
import { theme } from '../src/theme';

/** Renders the real route table at `path`. */
export function renderRoute(path = '/', { bank, random = () => 0 } = {}) {
  return render(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <GameProvider {...(bank ? { bank } : {})} random={random}>
        <MemoryRouter initialEntries={[path]}>
          <AppRoutes />
        </MemoryRouter>
      </GameProvider>
    </ThemeProvider>,
  );
}
