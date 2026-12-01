import { render, screen } from '@testing-library/react';
import { App } from '../src/App';

describe('App shell', () => {
  it('renders the home page with the app name', () => {
    render(<App />);
    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Howard Trivia');
  });
});
