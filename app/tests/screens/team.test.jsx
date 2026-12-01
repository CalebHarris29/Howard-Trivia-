import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from '../renderRoute';
import { makeBank } from '../logic/fixtures';

vi.mock('../../src/logic/facts', () => ({ fetchFact: vi.fn(async () => ({ status: 'fallback', text: 'fallback' })) }));

const bank = makeBank(); // correct answer is always "B"

async function startTeams(u, names) {
  renderRoute('/setup/team', { bank });
  if (names.length !== 2) await u.click(screen.getByTestId(`team-count-${names.length}`).querySelector('input'));
  for (const [i, n] of names.entries()) await u.type(screen.getByTestId(`team-name-${i + 1}`), n);
  await u.click(screen.getByTestId('setup-start'));
}

async function answer(u, letter) {
  await u.click(screen.getByTestId(`option-${letter}`));
  await u.click(screen.getByTestId('submit-answer'));
}

describe('Journey 3: team setup', () => {
  it('shows 2 team names by default, the online note, Back and Cancel', () => {
    renderRoute('/setup/team', { bank });
    expect(screen.getByTestId('team-name-1')).toBeInTheDocument();
    expect(screen.getByTestId('team-name-2')).toBeInTheDocument();
    expect(screen.queryByTestId('team-name-3')).not.toBeInTheDocument();
    expect(screen.getByTestId('online-note')).toHaveTextContent('Online play with game codes is coming later');
    expect(screen.getByTestId('back')).toBeInTheDocument();
    expect(screen.getByTestId('cancel')).toBeInTheDocument();
  });

  it('can add up to 4 teams', async () => {
    const u = userEvent.setup();
    renderRoute('/setup/team', { bank });
    await u.click(screen.getByTestId('team-count-4').querySelector('input'));
    expect(screen.getByTestId('team-name-4')).toBeInTheDocument();
  });

  it('rejects duplicate team names and points at the repeat', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Bison', 'bison']);
    expect(screen.getByTestId('error-message')).toHaveTextContent(/Fix the highlighted team names/);
    expect(screen.getByText(/Another team is already called "bison"/)).toBeInTheDocument();
    expect(screen.getByTestId('team-name-2')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByTestId('team-name-1')).toHaveAttribute('aria-invalid', 'false');
  });

  it('rejects empty and invalid team names', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['<x>', 'B']);
    expect(screen.getByText(/Use only letters/)).toBeInTheDocument();
  });
});

describe('Journey 3: pass-and-play', () => {
  it('shows team scores and whose turn it is to pick', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue']);
    expect(screen.getByTestId('team-score-Red')).toHaveTextContent('0');
    expect(screen.getByTestId('team-score-Blue')).toHaveTextContent('0');
    expect(screen.getByTestId('turn')).toHaveTextContent('Red, pick a question.');
  });

  it('a wrong first answer hides the answer and shows the steal banner for the next team', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue', 'Gold']);
    await u.click(screen.getByTestId('tile-2-1'));
    expect(screen.getByTestId('answering-team')).toHaveTextContent('Answering: Red');
    await answer(u, 'A');
    expect(screen.getByTestId('feedback')).toHaveTextContent('Incorrect for Red. The answer stays hidden');
    expect(screen.getByTestId('feedback')).not.toHaveTextContent(/correct answer is/);
    expect(screen.getByTestId('steal-banner')).toHaveTextContent('Steal! Blue, choose an answer for 200 points.');
    expect(screen.getByTestId('answering-team')).toHaveTextContent('Answering: Blue');
    expect(screen.getByTestId('submit-answer')).toBeDisabled(); // options were reset
  });

  it('a successful steal earns full points and the picker rotates', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue']);
    await u.click(screen.getByTestId('tile-3-2'));
    await answer(u, 'C');
    await answer(u, 'B');
    expect(screen.getByTestId('feedback')).toHaveTextContent('Correct! Blue earned 300 points.');
    await u.click(screen.getByTestId('continue'));
    expect(screen.getByTestId('team-score-Blue')).toHaveTextContent('300');
    expect(screen.getByTestId('team-score-Red')).toHaveTextContent('0');
    expect(screen.getByTestId('turn')).toHaveTextContent('Blue, pick a question.');
  });

  it('when every team misses, the answer is revealed and nobody scores', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue']);
    await u.click(screen.getByTestId('tile-1-1'));
    await answer(u, 'A');
    await answer(u, 'D');
    expect(screen.getByTestId('feedback')).toHaveTextContent('No team got it. The correct answer is B. b.');
  });

  it('a full team game ends on results with the winner', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue']);
    // Red answers its own picks correctly; on Blue's picks both teams miss, so only Red scores.
    let turn = 0;
    for (let r = 1; r <= 3; r++) {
      for (let c = 1; c <= 4; c++) {
        await u.click(screen.getByTestId(`tile-${r}-${c}`));
        if (turn % 2 === 0) {
          await answer(u, 'B');
        } else {
          await answer(u, 'A'); // Blue misses
          await answer(u, 'A'); // Red misses the steal too
        }
        await u.click(screen.getByTestId('continue'));
        turn++;
      }
    }
    expect(screen.getByTestId('results')).toBeInTheDocument();
    expect(screen.getByTestId('winner')).toHaveTextContent('Winner: Red');
    expect(screen.getByTestId('completed-count')).toHaveTextContent('12 of 12');
  }, 30000);

  it('equal scores are shown as a tie', async () => {
    const u = userEvent.setup();
    await startTeams(u, ['Red', 'Blue']);
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    expect(screen.getByTestId('winner')).toHaveTextContent("It's a tie between Red and Blue.");
  });
});
