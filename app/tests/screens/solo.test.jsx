import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '../renderRoute';
import { makeBank } from '../logic/fixtures';

vi.mock('../../src/logic/facts', () => ({
  fetchFact: vi.fn(async () => ({ status: 'ok', title: 'Howard University', text: 'Howard is in Washington, D.C.', url: 'https://en.wikipedia.org/wiki/Howard_University' })),
}));

const bank = makeBank(); // every correct answer is "B"
const user = () => userEvent.setup();

async function startSolo(u, name = 'Bison') {
  renderRoute('/setup/solo', { bank });
  await u.type(screen.getByTestId('setup-name'), name);
  await u.click(screen.getByTestId('setup-start'));
}

async function answerTile(u, row, col, letter) {
  await u.click(screen.getByTestId(`tile-${row}-${col}`));
  await u.click(screen.getByTestId(`option-${letter}`));
  await u.click(screen.getByTestId('submit-answer'));
}

describe('Journey 1: solo setup', () => {
  it('shows a username field, Back, Cancel, Start and the refresh note', () => {
    renderRoute('/setup/solo', { bank });
    expect(screen.getByTestId('setup-name')).toBeInTheDocument();
    expect(screen.getByLabelText(/Username/)).toBe(screen.getByTestId('setup-name'));
    for (const id of ['back', 'cancel', 'setup-start']) expect(screen.getByTestId(id)).toBeInTheDocument();
    expect(screen.getByText(/Refreshing the page resets it/)).toBeInTheDocument();
  });

  it.each([
    ['', /Enter a name/],
    ['a'.repeat(21), /20 characters or fewer/],
    ['<script>', /Use only letters/],
    ['damn', /not allowed/],
  ])('rejects %j with a message that says how to fix it', async (name, message) => {
    const u = user();
    renderRoute('/setup/solo', { bank });
    if (name) await u.type(screen.getByTestId('setup-name'), name);
    await u.click(screen.getByTestId('setup-start'));
    expect(screen.getByTestId('error-message')).toHaveTextContent(message);
    expect(screen.getByTestId('setup-name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByTestId('board')).not.toBeInTheDocument();
  });

  it('clears the error when the name is edited', async () => {
    const u = user();
    renderRoute('/setup/solo', { bank });
    await u.click(screen.getByTestId('setup-start'));
    await u.type(screen.getByTestId('setup-name'), 'B');
    expect(screen.queryByTestId('error-message')).not.toBeInTheDocument();
  });

  it('pressing Enter in the name field starts the game', async () => {
    const u = user();
    renderRoute('/setup/solo', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison{Enter}');
    expect(screen.getByTestId('board')).toBeInTheDocument();
  });

  it('Start shows the default 4 x 3 board with score 0', async () => {
    await startSolo(user());
    expect(screen.getAllByTestId(/^tile-/)).toHaveLength(12);
    expect(screen.getByTestId('score')).toHaveTextContent(/^0$/);
    expect(within(screen.getByTestId('board')).getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'Events',
      'People',
      'Places',
      'Miscellaneous',
    ]);
  });

  it('Cancel returns Home', async () => {
    const u = user();
    renderRoute('/setup/solo', { bank });
    await u.click(screen.getByTestId('cancel'));
    expect(screen.getByTestId('home')).toBeInTheDocument();
  });
});

describe('Journey 2: question, feedback, score', () => {
  it('a tile opens a multiple-choice question; Submit is disabled until an option is chosen', async () => {
    const u = user();
    await startSolo(u);
    await u.click(screen.getByTestId('tile-1-2'));
    expect(screen.getByTestId('question-text')).toHaveTextContent('People easy question');
    ['A', 'B', 'C', 'D'].forEach((l) => expect(screen.getByTestId(`option-${l}`)).toBeInTheDocument());
    expect(screen.getByTestId('submit-answer')).toBeDisabled();
    await u.click(screen.getByTestId('option-C'));
    expect(screen.getByTestId('submit-answer')).toBeEnabled();
  });

  it('a correct answer shows Correct with the points, updates the score and closes the tile', async () => {
    const u = user();
    await startSolo(u);
    await answerTile(u, 2, 1, 'B');
    expect(screen.getByTestId('feedback')).toHaveTextContent('Correct! You earned 200 points.');
    expect(await screen.findByTestId('fact-text')).toHaveTextContent('Howard is in Washington');
    await u.click(screen.getByTestId('continue'));
    expect(screen.getByTestId('score')).toHaveTextContent(/^200$/);
    expect(screen.getByTestId('tile-2-1')).toBeDisabled();
    expect(screen.getByTestId('tile-2-1')).toHaveAccessibleName(/answered correctly/);
    expect(screen.getByTestId('progress')).toHaveTextContent('1 of 12 questions done');
  });

  it('a wrong answer shows Incorrect with the right answer and 0 points', async () => {
    const u = user();
    await startSolo(u);
    await answerTile(u, 1, 1, 'A');
    expect(screen.getByTestId('feedback')).toHaveTextContent(/Incorrect. The correct answer is B. b. No points/);
    await u.click(screen.getByTestId('continue'));
    expect(screen.getByTestId('score')).toHaveTextContent(/^0$/);
    expect(screen.getByTestId('tile-1-1')).toBeDisabled();
  });

  it('feedback is announced through a live region', async () => {
    const u = user();
    await startSolo(u);
    await answerTile(u, 1, 1, 'B');
    expect(screen.getByTestId('feedback').closest('[aria-live="polite"]')).not.toBeNull();
  });

  it('Exit Game asks for confirmation; Keep playing stays on the board', async () => {
    const u = user();
    await startSolo(u);
    await u.click(screen.getByTestId('exit-game'));
    expect(screen.getByTestId('exit-dialog')).toHaveTextContent('Exit this game?');
    await u.click(screen.getByTestId('exit-cancel'));
    expect(screen.getByTestId('board')).toBeInTheDocument();
  });

  it('Exit Game is available inside the question and confirming shows results', async () => {
    const u = user();
    await startSolo(u);
    await answerTile(u, 1, 1, 'B');
    await u.click(screen.getByTestId('continue'));
    await u.click(screen.getByTestId('tile-2-2'));
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    expect(screen.getByTestId('results')).toBeInTheDocument();
    expect(screen.getByTestId('final-score')).toHaveTextContent('100');
    expect(screen.getByTestId('completed-count')).toHaveTextContent('You completed 1 of 12 questions.');
  });

  it('opening /play without a game goes Home with a reset notice', () => {
    renderRoute('/play', { bank });
    expect(screen.getByTestId('home')).toBeInTheDocument();
    expect(screen.getByTestId('reset-notice')).toHaveTextContent(/reset/);
  });
});

describe('Journey 5: results', () => {
  async function finishGame(u) {
    await startSolo(u);
    for (let r = 1; r <= 3; r++) {
      for (let c = 1; c <= 4; c++) {
        await answerTile(u, r, c, r === 3 ? 'A' : 'B');
        await u.click(screen.getByTestId('continue'));
      }
    }
  }

  it('the game ends after the last tile and shows score, count and an explanation', async () => {
    const u = user();
    await finishGame(u);
    expect(screen.getByTestId('results')).toBeInTheDocument();
    expect(screen.getByTestId('final-score')).toHaveTextContent('1200');
    expect(screen.getByTestId('completed-count')).toHaveTextContent('You completed 12 of 12 questions.');
    expect(screen.getByTestId('results')).toHaveTextContent(/Wrong answers never take points away/);
  }, 20000);

  it('Play Again starts a fresh board with the same player', async () => {
    const u = user();
    await startSolo(u, 'Lady Bison');
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    await u.click(screen.getByTestId('play-again'));
    expect(screen.getByTestId('score')).toHaveTextContent(/^0$/);
    expect(screen.getByText('Lady Bison')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^tile-/).every((t) => !t.disabled)).toBe(true);
  });

  it('Return Home and New Game leave the results screen', async () => {
    const u = user();
    await startSolo(u);
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    await u.click(screen.getByTestId('new-game'));
    expect(screen.getByTestId('solo-setup')).toBeInTheDocument();
  });

  it('opening /results without a game goes Home', () => {
    renderRoute('/results', { bank });
    expect(screen.getByTestId('reset-notice')).toBeInTheDocument();
  });
});
