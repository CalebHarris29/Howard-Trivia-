import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { AppRoutes } from '../src/routes';
import { theme } from '../src/theme';

/** Renders the real route table at `path`. */
export function renderRoute(path = '/', { wrapper: Extra = ({ children }) => children } = {}) {
  return render(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={[path]}>
        <Extra>
          <AppRoutes />
        </Extra>
      </MemoryRouter>
    </ThemeProvider>,
  );
}
