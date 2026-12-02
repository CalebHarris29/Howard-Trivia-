import { buildBoard, defaultSettings } from '../../src/logic/board';
import {
  RuleError,
  currentTeam,
  endGame,
  newGame,
  openTile,
  results,
  submitAnswer,
} from '../../src/logic/game';
import { makeBank, seeded } from './fixtures';

const bank = makeBank();
const questions = Object.fromEntries(bank.map((q) => [q.id, q]));
const board = () => buildBoard(defaultSettings(), bank, seeded(1));
const solo = () => newGame({ board: board(), players: ['Bison'] });
const teams = (n = 3) => newGame({ board: board(), players: Array.from({ length: n }, (_, i) => `T${i}`) });
const questionAt = (s, row, col) => questions[s.board.tiles[row - 1][col - 1].questionId];

/** Opens a tile and answers it; returns { state, outcome }. */
function play(state, team, row, col, choice) {
  const opened = openTile(state, team, row, col);
  return submitAnswer(opened, team, choice, questionAt(opened, row, col));
}
const answer = (state, team, choice) =>
  submitAnswer(state, team, choice, questionAt(state, state.active.row, state.active.col));

function expectRuleError(fn, code) {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(RuleError);
    expect(e.code).toBe(code);
    return;
  }
  throw new Error(`expected RuleError ${code}`);
}

describe('newGame', () => {
  it('one player is solo mode', () => {
    const s = solo();
    expect(s.mode).toBe('solo');
    expect(s.teams).toEqual([{ name: 'Bison', score: 0 }]);
    expect(s).toMatchObject({ picker: 0, active: null, finished: false, completed: 0 });
  });

  it('two to four players is team mode', () => {
    expect(teams(2).mode).toBe('team');
    expect(teams(4).mode).toBe('team');
  });

  it('rejects zero or five players', () => {
    expectRuleError(() => newGame({ board: board(), players: [] }), 'bad_players');
    expectRuleError(() => newGame({ board: board(), players: ['a', 'b', 'c', 'd', 'e'] }), 'bad_players');
  });

  it('does not mutate inputs', () => {
    const b = board();
    const copy = structuredClone(b);
    play(newGame({ board: b, players: ['X'] }), 0, 1, 1, 'B');
    expect(b).toEqual(copy);
  });
});

describe('solo answers', () => {
  it('correct answer awards the tile points', () => {
    const { state, outcome } = play(solo(), 0, 2, 1, 'B');
    expect(outcome).toMatchObject({ correct: true, pointsAwarded: 200, tileClosed: true, correctAnswer: 'B' });
    expect(state.teams[0].score).toBe(200);
  });

  it('wrong answer awards zero and reveals the right answer', () => {
    const { state, outcome } = play(solo(), 0, 3, 1, 'A');
    expect(outcome).toMatchObject({ correct: false, pointsAwarded: 0, tileClosed: true, correctAnswer: 'B' });
    expect(state.teams[0].score).toBe(0);
  });

  it('wrong answers never subtract', () => {
    let { state } = play(solo(), 0, 1, 1, 'B');
    ({ state } = play(state, 0, 3, 4, 'D'));
    expect(state.teams[0].score).toBe(100);
  });

  it('accepts lower-case choices', () => {
    expect(play(solo(), 0, 1, 1, 'b').outcome.correct).toBe(true);
  });

  it('marks the tile closed with its result and counts it', () => {
    const { state } = play(solo(), 0, 1, 2, 'B');
    expect(state.board.tiles[0][1]).toMatchObject({
      status: 'closed',
      result: { answeredBy: 0, correct: true, points: 100 },
    });
    expect(state.completed).toBe(1);
  });

  it('a closed tile can never be opened again', () => {
    const { state } = play(solo(), 0, 1, 1, 'A');
    expectRuleError(() => openTile(state, 0, 1, 1), 'tile_closed');
  });

  it('submitting with no open question is rejected', () => {
    expectRuleError(() => submitAnswer(solo(), 0, 'B', questionAt(solo(), 1, 1)), 'no_open_question');
  });

  it('cannot answer the same question twice', () => {
    const { state } = play(solo(), 0, 1, 1, 'B');
    expectRuleError(() => submitAnswer(state, 0, 'B', questionAt(state, 1, 1)), 'no_open_question');
    expect(state.teams[0].score).toBe(100);
  });

  it('cannot open a second tile while one is open', () => {
    const s = openTile(solo(), 0, 1, 1);
    expectRuleError(() => openTile(s, 0, 1, 2), 'question_open');
  });

  it.each(['E', '', null, undefined, 'AB', 1])('rejects invalid option %j without using the turn', (bad) => {
    const s = openTile(solo(), 0, 1, 1);
    expectRuleError(() => answer(s, 0, bad), 'invalid_option');
    expect(answer(s, 0, 'B').outcome.correct).toBe(true);
  });

  it('rejects an answer checked against the wrong question', () => {
    const s = openTile(solo(), 0, 1, 1);
    expectRuleError(() => submitAnswer(s, 0, 'B', questionAt(s, 2, 2)), 'wrong_question');
  });

  it.each([
    [0, 1],
    [4, 1],
    [1, 0],
    [1, 5],
    ['1', 1],
  ])('rejects tile (%j, %j)', (row, col) => {
    expectRuleError(() => openTile(solo(), 0, row, col), 'bad_tile');
  });

  it('a perfect default game scores 2400 and finishes', () => {
    let s = solo();
    for (let r = 1; r <= 3; r++) for (let c = 1; c <= 4; c++) s = play(s, 0, r, c, 'B').state;
    expect(s.teams[0].score).toBe(4 * (100 + 200 + 300));
    expect(s).toMatchObject({ finished: true, completed: 12 });
  });

  it('is not finished until the last tile closes', () => {
    let s = solo();
    const cells = [];
    for (let r = 1; r <= 3; r++) for (let c = 1; c <= 4; c++) cells.push([r, c]);
    cells.slice(0, -1).forEach(([r, c]) => (s = play(s, 0, r, c, 'A').state));
    expect(s.finished).toBe(false);
    s = play(s, 0, ...cells.at(-1), 'A').state;
    expect(s.finished).toBe(true);
  });

  it('no moves after the game ends', () => {
    expectRuleError(() => openTile(endGame(solo()), 0, 1, 1), 'game_over');
  });

  it('no answers after the game ends, even with a question open', () => {
    const s = openTile(solo(), 0, 1, 1);
    const ended = { ...endGame(s), active: s.active }; // a stale open question must still be refused
    expectRuleError(() => submitAnswer(ended, 0, 'B', questionAt(s, 1, 1)), 'game_over');
  });

  it('opening a tile or ending the game never changes the score', () => {
    const s = endGame(openTile(solo(), 0, 3, 4));
    expect(s.teams[0].score).toBe(0);
  });
});

describe('team turns and stealing', () => {
  it('only the picker may open a tile', () => {
    expectRuleError(() => openTile(teams(3), 1, 1, 1), 'not_your_turn');
  });

  it('currentTeam is the picker, then the answering team', () => {
    let s = teams(3);
    expect(currentTeam(s)).toBe(0);
    s = openTile(s, 0, 1, 1);
    expect(currentTeam(s)).toBe(0);
    s = answer(s, 0, 'A').state;
    expect(currentTeam(s)).toBe(1);
  });

  it('the picker answers first; others are out of turn', () => {
    const s = openTile(teams(3), 0, 1, 1);
    expectRuleError(() => answer(s, 1, 'B'), 'not_your_turn');
  });

  it('a correct first answer closes the tile', () => {
    const { state, outcome } = play(teams(3), 0, 2, 2, 'B');
    expect(outcome.tileClosed).toBe(true);
    expect(state.teams[0].score).toBe(200);
  });

  it('a wrong first answer hides the right answer and offers a steal', () => {
    const { state, outcome } = play(teams(3), 0, 2, 2, 'A');
    expect(outcome).toMatchObject({ correct: false, tileClosed: false, correctAnswer: null, steal: true, nextTeam: 1 });
    expect(state.active.answering).toBe(1);
  });

  it('a successful steal earns full points and closes the tile', () => {
    let { state } = play(teams(3), 0, 3, 1, 'A');
    const r = answer(state, 1, 'B');
    expect(r.outcome).toMatchObject({ correct: true, pointsAwarded: 300, tileClosed: true, correctAnswer: 'B' });
    expect(r.state.teams.map((t) => t.score)).toEqual([0, 300, 0]);
  });

  it('a failed steal passes to the next team in order', () => {
    let { state } = play(teams(4), 0, 1, 1, 'A');
    let r = answer(state, 1, 'C');
    expect(r.outcome).toMatchObject({ correct: false, tileClosed: false, nextTeam: 2, steal: true });
    r = answer(r.state, 2, 'D');
    expect(r.outcome.nextTeam).toBe(3);
  });

  it('steal order wraps around from the picker', () => {
    let s = play(teams(3), 0, 1, 1, 'B').state; // picker -> 1
    s = openTile(s, 1, 1, 2);
    let r = answer(s, 1, 'A');
    expect(r.outcome.nextTeam).toBe(2);
    r = answer(r.state, 2, 'A');
    expect(r.outcome.nextTeam).toBe(0);
  });

  it('answering out of turn during a steal is rejected', () => {
    const { state } = play(teams(3), 0, 1, 1, 'A');
    expectRuleError(() => answer(state, 2, 'B'), 'not_your_turn');
    expectRuleError(() => answer(state, 0, 'B'), 'not_your_turn');
  });

  it('when everyone is wrong the tile closes with no points and reveals the answer', () => {
    let s = play(teams(3), 0, 1, 1, 'A').state;
    s = answer(s, 1, 'C').state;
    const r = answer(s, 2, 'D');
    expect(r.outcome).toMatchObject({ tileClosed: true, correctAnswer: 'B', nextTeam: null, steal: false });
    expect(r.state.teams.map((t) => t.score)).toEqual([0, 0, 0]);
    expect(r.state.board.tiles[0][0].result).toEqual({ answeredBy: null, correct: false, points: 0 });
  });

  it('the picker rotates after every closed tile', () => {
    let s = teams(3);
    s = play(s, 0, 1, 1, 'B').state;
    expect(s.picker).toBe(1);
    s = play(s, 1, 1, 2, 'A').state;
    s = answer(s, 2, 'A').state;
    s = answer(s, 0, 'A').state;
    expect(s.picker).toBe(2);
    s = play(s, 2, 1, 3, 'B').state;
    expect(s.picker).toBe(0);
  });

  it('rotation follows the picker, not the team that stole', () => {
    let s = play(teams(3), 0, 1, 1, 'A').state;
    s = answer(s, 1, 'B').state; // team 1 steals
    expect(s.picker).toBe(1);
  });

  it('reports the next picker when a tile closes', () => {
    expect(play(teams(2), 0, 1, 1, 'B').outcome.nextPicker).toBe(1);
  });
});

describe('results', () => {
  it('solo results show score, completed count and total', () => {
    const s = endGame(play(solo(), 0, 1, 1, 'B').state);
    expect(results(s)).toEqual({
      mode: 'solo',
      scores: [{ name: 'Bison', score: 100 }],
      winners: ['Bison'],
      tie: false,
      completed: 1,
      total: 12,
    });
  });

  it('the highest team score wins', () => {
    let s = play(teams(2), 0, 2, 1, 'B').state; // T0 +200
    s = play(s, 1, 1, 1, 'B').state; // T1 +100
    expect(results(endGame(s))).toMatchObject({ winners: ['T0'], tie: false });
  });

  it('equal top scores are a tie', () => {
    let s = play(teams(3), 0, 1, 1, 'B').state;
    s = play(s, 1, 1, 2, 'B').state;
    expect(results(endGame(s))).toMatchObject({ winners: ['T0', 'T1'], tie: true });
  });

  it('all zero is a tie between everyone', () => {
    expect(results(endGame(teams(2)))).toMatchObject({ winners: ['T0', 'T1'], tie: true });
  });

  it('exiting mid-question leaves that tile unanswered', () => {
    const s = endGame(openTile(solo(), 0, 1, 1));
    expect(s.active).toBeNull();
    expect(s.board.tiles[0][0].status).toBe('open');
    expect(s.finished).toBe(true);
  });
});
