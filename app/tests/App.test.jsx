import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { renderRoute } from './renderRoute';

const ROUTES = ['/', '/setup/solo', '/setup/team', '/create', '/play', '/results', '/how-to-play', '/login', '/nope'];

describe('app shell', () => {
  it('renders Home inside the hash router', () => {
    render(<App />);
    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Howard Trivia');
  });

  it.each(ROUTES)('%s has the top nav, a breadcrumb and the privacy footer', (path) => {
    renderRoute(path);
    for (const id of ['nav-solo', 'nav-team', 'nav-create', 'nav-help', 'nav-login']) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
    expect(screen.getByTestId('breadcrumb')).toBeInTheDocument();
    expect(screen.getByTestId('privacy-note')).toHaveTextContent(/only the name or team names/);
  });

  it('marks the current page in the nav and breadcrumb', () => {
    renderRoute('/login');
    expect(screen.getByTestId('nav-login')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByTestId('breadcrumb')).toHaveTextContent(/Home.*Log in/);
  });

  it('Home offers Solo, Team, Create Your Own and How to Play', () => {
    renderRoute('/');
    expect(screen.getByTestId('home-solo')).toHaveAttribute('href', '/setup/solo');
    expect(screen.getByTestId('home-team')).toHaveAttribute('href', '/setup/team');
    expect(screen.getByTestId('home-create')).toHaveAttribute('href', '/create');
    expect(screen.getByTestId('home-help')).toHaveAttribute('href', '/how-to-play');
  });

  it('nav links navigate', async () => {
    renderRoute('/');
    await userEvent.click(screen.getByTestId('nav-login'));
    expect(screen.getByTestId('login')).toHaveTextContent(/coming soon/i);
  });

  it('mobile nav opens, navigates, and closes', async () => {
    const matchMedia = vi.fn().mockImplementation((query) => ({
      matches: true,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
    vi.stubGlobal('matchMedia', matchMedia);

    try {
      renderRoute('/');
      const user = userEvent.setup();
      await user.click(screen.getByRole('button', { name: 'Open menu' }));
      await user.click(await screen.findByTestId('nav-help'));

      expect(screen.getByTestId('how-to-play')).toBeInTheDocument();
      await waitFor(() => expect(screen.queryByTestId('nav-help')).not.toBeInTheDocument());
      expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('unknown pages show Not found with a way home', async () => {
    renderRoute('/does-not-exist');
    expect(screen.getByTestId('not-found')).toBeInTheDocument();
    expect(screen.getByTestId('breadcrumb')).toHaveTextContent('Page not found');
    await userEvent.click(screen.getByTestId('return-home'));
    expect(screen.getByTestId('home')).toBeInTheDocument();
  });

  it('Log in explains accounts are coming and what they would store', () => {
    renderRoute('/login');
    expect(screen.getByTestId('login')).toHaveTextContent(/hashed password/);
  });

  it('has a skip link to the main content', () => {
    renderRoute('/');
    expect(screen.getByText('Skip to main content')).toHaveAttribute('href', '#main');
    expect(document.getElementById('main')).toBeInTheDocument();
  });
});

describe('ErrorBoundary', () => {
  function Boom() {
    throw new Error('kaboom');
  }

  it('shows a friendly message and a Return Home button', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('error-message')).toHaveTextContent(/Something went wrong/);
    expect(screen.getByTestId('error-message')).not.toHaveTextContent('kaboom');
    await userEvent.click(screen.getByTestId('return-home'));
    expect(window.location.hash).toBe('#/');
  });
});
