// Branches found uncovered by control-flow (white-box) analysis of the coverage report.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuestionDialog } from '../../src/components/QuestionDialog';
import { useGame } from '../../src/game/GameContext';
import { renderRoute } from '../renderRoute';
import { makeBank } from '../logic/fixtures';

vi.mock('../../src/logic/facts', () => ({ fetchFact: vi.fn(async () => ({ status: 'fallback', text: 'fallback' })) }));

const bank = makeBank();

describe('edge cases from control-flow analysis', () => {
  it('QuestionDialog: if the answer cannot be submitted, it says so and keeps the question open', async () => {
    const u = userEvent.setup();
    const tile = { row: 1, col: 1, category: 'Events', points: 100 };
    render(
      <QuestionDialog
        open
        tile={tile}
        question={bank[0]}
        mode="solo"
        teams={[{ name: 'Bison', score: 0 }]}
        answering={0}
        onAnswer={() => {
          throw new Error('rule rejected the answer');
        }}
        onContinue={() => {}}
        onExit={() => {}}
      />,
    );
    await u.click(screen.getByTestId('option-B'));
    await u.click(screen.getByTestId('submit-answer'));
    expect(screen.getByTestId('error-message')).toHaveTextContent(/could not be submitted.*try Submit again/);
    expect(screen.queryByTestId('feedback')).not.toBeInTheDocument();
    expect(screen.getByTestId('submit-answer')).toBeInTheDocument();
  });

  it('Results: Return Home clears the finished game and goes Home', async () => {
    const u = userEvent.setup();
    renderRoute('/setup/solo', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison{Enter}');
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    await u.click(screen.getByTestId('return-home'));
    expect(screen.getByTestId('home')).toBeInTheDocument();
    // The game was cleared, so the board is no longer reachable.
    await u.click(screen.getByTestId('nav-solo'));
    expect(screen.getByTestId('solo-setup')).toBeInTheDocument();
  });

  it('useGame outside its provider fails loudly instead of misbehaving', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    function Orphan() {
      useGame();
      return null;
    }
    expect(() => render(<Orphan />)).toThrow('useGame must be used inside <GameProvider>');
  });
});
