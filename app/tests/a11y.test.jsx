// Automated accessibility checks (axe-core) for every screen and the main game states.
// Colour contrast needs a real browser, so it is checked separately (see docs/ethical-review.md).
import axe from 'axe-core';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderRoute } from './renderRoute';
import { makeBank } from './logic/fixtures';

vi.mock('../src/logic/facts', () => ({ fetchFact: vi.fn(async () => ({ status: 'fallback', text: 'fallback' })) }));

const bank = makeBank();

async function expectNoViolations() {
  const result = await axe.run(document.body, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary).toEqual([]);
}

describe('accessibility (axe)', () => {
  it.each(['/', '/setup/solo', '/setup/team', '/create', '/how-to-play', '/login', '/missing'])('%s', async (path) => {
    renderRoute(path, { bank });
    await expectNoViolations();
  });

  it('solo setup with a validation error', async () => {
    const u = userEvent.setup();
    renderRoute('/setup/solo', { bank });
    await u.click(screen.getByTestId('setup-start'));
    await expectNoViolations();
  });

  it('board, open question, feedback and results', async () => {
    const u = userEvent.setup();
    renderRoute('/setup/solo', { bank });
    await u.type(screen.getByTestId('setup-name'), 'Bison{Enter}');
    await expectNoViolations();
    await u.click(screen.getByTestId('tile-1-1'));
    await expectNoViolations();
    await u.click(screen.getByTestId('option-B'));
    await u.click(screen.getByTestId('submit-answer'));
    await screen.findByTestId('fact-text');
    await expectNoViolations();
    await u.click(screen.getByTestId('exit-game'));
    await u.click(screen.getByTestId('exit-confirm'));
    await screen.findByTestId('results');
    await expectNoViolations();
  });

  it('team play with a steal banner', async () => {
    const u = userEvent.setup();
    renderRoute('/setup/team', { bank });
    await u.type(screen.getByTestId('team-name-1'), 'Red');
    await u.type(screen.getByTestId('team-name-2'), 'Blue');
    await u.click(screen.getByTestId('setup-start'));
    await u.click(screen.getByTestId('tile-1-1'));
    await u.click(screen.getByTestId('option-A'));
    await u.click(screen.getByTestId('submit-answer'));
    await screen.findByTestId('steal-banner');
    await expectNoViolations();
  });
});
