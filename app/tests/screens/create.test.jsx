import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '../renderRoute';
import { makeBank } from '../logic/fixtures';

vi.mock('../../src/logic/facts', () => ({ fetchFact: vi.fn(async () => ({ status: 'fallback', text: 'fallback' })) }));

const bank = makeBank();
const checkbox = (name) => within(screen.getByTestId(`category-${name}`)).getByRole('checkbox');
const radio = (testid) => within(screen.getByTestId(testid)).getByRole('radio');

describe('Journey 4: Create Your Own', () => {
  it('has categories, difficulty, board size, game name and preview on one screen', () => {
    renderRoute('/create', { bank });
    ['Events', 'People', 'Places', 'Miscellaneous'].forEach((c) => expect(checkbox(c)).toBeChecked());
    expect(radio('difficulty-mixed')).toBeChecked();
    expect(radio('rows-3')).toBeChecked();
    expect(screen.getByTestId('game-name')).toBeInTheDocument();
    expect(screen.getByTestId('board-preview')).toHaveTextContent('4 categories x 3 rows = 12 tiles');
    for (const id of ['back', 'cancel', 'setup-start']) expect(screen.getByTestId(id)).toBeInTheDocument();
  });

  it('the preview updates live and changing one setting keeps the others', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    await u.click(radio('difficulty-hard'));
    await u.type(screen.getByTestId('game-name'), 'Quiz night');
    await u.click(checkbox('Places'));
    await u.click(radio('rows-2'));
    expect(screen.getByTestId('board-preview')).toHaveTextContent('3 categories x 2 rows = 6 tiles');
    expect(radio('difficulty-hard')).toBeChecked();
    expect(screen.getByTestId('game-name')).toHaveValue('Quiz night');
    expect(checkbox('Events')).toBeChecked();
  });

  it('needs at least 2 categories and a valid name before starting', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    for (const c of ['People', 'Places', 'Miscellaneous']) await u.click(checkbox(c));
    await u.click(screen.getByTestId('setup-start'));
    expect(screen.getByTestId('error-message')).toHaveTextContent(/Fix the highlighted settings/);
    expect(screen.getByText(/Pick at least 2/)).toBeInTheDocument();
    expect(screen.getByText(/Enter a name/)).toBeInTheDocument();
    expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument();
  });

  it('rejects a game name over 50 characters or with symbols', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison');
    await u.type(screen.getByTestId('game-name'), '<b>fun</b>');
    await u.click(screen.getByTestId('setup-start'));
    expect(screen.getByText(/Use only letters/)).toBeInTheDocument();
  });

  it('confirms the settings, then shows a board that matches them exactly', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison');
    await u.click(checkbox('People'));
    await u.click(checkbox('Miscellaneous'));
    await u.click(radio('rows-2'));
    await u.click(radio('difficulty-medium'));
    await u.type(screen.getByTestId('game-name'), 'Two by two');
    await u.click(screen.getByTestId('setup-start'));
    expect(screen.getByTestId('confirm-dialog')).toHaveTextContent('2 categories x 2 rows = 4 tiles');
    await u.click(screen.getByTestId('confirm-start'));

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Two by two');
    const board = screen.getByTestId('board');
    expect(within(board).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Events', 'Places']);
    const tiles = screen.getAllByTestId(/^tile-/);
    expect(tiles).toHaveLength(4);
    tiles.forEach((t) => expect(t).toHaveTextContent('200')); // medium only
  });

  it('Change settings in the confirm step keeps every selection', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison');
    await u.click(radio('rows-1'));
    await u.click(screen.getByTestId('setup-start'));
    await u.click(screen.getByTestId('confirm-back'));
    await waitFor(() => expect(screen.queryByTestId('confirm-dialog')).not.toBeInTheDocument());
    expect(radio('rows-1')).toBeChecked();
    expect(screen.getByTestId('setup-name')).toHaveValue('Bison');
  });

  it('Cancel returns Home', async () => {
    const u = userEvent.setup();
    renderRoute('/create', { bank });
    await u.click(screen.getByTestId('cancel'));
    expect(screen.getByTestId('home')).toBeInTheDocument();
  });
});
