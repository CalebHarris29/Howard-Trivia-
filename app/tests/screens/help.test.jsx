import { screen } from '@testing-library/react';
import { renderRoute } from '../renderRoute';

describe('How to Play', () => {
  it('explains rules, scoring, stealing, online play and what is saved', () => {
    renderRoute('/how-to-play');
    const page = screen.getByTestId('how-to-play');
    expect(page).toHaveTextContent(/row 2 is medium \(200\)/);
    expect(page).toHaveTextContent(/A wrong answer earns 0/);
    expect(page).toHaveTextContent(/steal for the full points/);
    expect(page).toHaveTextContent(/the game is a tie/);
    expect(page).toHaveTextContent(/Online play with game codes is coming later/);
    expect(page).toHaveTextContent(/Nothing is sent to a server and there is no tracking/);
    expect(page).toHaveTextContent(/Refreshing or closing the page clears the game/);
  });

  it('is reachable from the nav and has a heading for each section', () => {
    renderRoute('/how-to-play');
    expect(screen.getByTestId('nav-help')).toHaveAttribute('aria-current', 'page');
    expect(screen.getAllByRole('heading', { level: 2 }).length).toBeGreaterThanOrEqual(6);
  });
});
