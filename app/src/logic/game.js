// Game state machine. Every function is pure: it returns a new state and never mutates its input.
// The score can only change inside submitAnswer.
import { RuleError } from './errors';

export { RuleError };

export const OPTIONS = ['A', 'B', 'C', 'D'];
export const MIN_TEAMS = 2;
export const MAX_TEAMS = 4;

const clone = (s) => structuredClone(s);

export function newGame({ board, players }) {
  if (!Array.isArray(players) || players.length < 1 || players.length > MAX_TEAMS) {
    throw new RuleError('bad_players', `A game needs 1 player or ${MIN_TEAMS} to ${MAX_TEAMS} teams.`);
  }
  return {
    mode: players.length === 1 ? 'solo' : 'team',
    teams: players.map((name) => ({ name, score: 0 })),
    board: clone(board),
    picker: 0,
    active: null,
    finished: false,
    completed: 0,
  };
}

/** The team whose move it is: the answering team while a question is open, otherwise the picker. */
export function currentTeam(state) {
  return state.active ? state.active.answering : state.picker;
}

function tileAt(state, row, col) {
  if (!Number.isInteger(row) || !Number.isInteger(col)) return null;
  return state.board.tiles[row - 1]?.[col - 1] ?? null;
}

export function openTile(state, team, row, col) {
  if (state.finished) throw new RuleError('game_over', 'This game is over. Start a new game to keep playing.');
  if (state.active) throw new RuleError('question_open', 'Finish the open question first.');
  const tile = tileAt(state, row, col);
  if (!tile) throw new RuleError('bad_tile', 'That tile is not on this board.');
  if (tile.status !== 'open') throw new RuleError('tile_closed', 'That question has already been played.');
  if (team !== state.picker) throw new RuleError('not_your_turn', `It is ${state.teams[state.picker].name}'s turn to pick.`);
  const next = clone(state);
  next.active = { row, col, answering: team, tried: [] };
  return next;
}

function closeTile(state, result) {
  const tile = state.board.tiles[state.active.row - 1][state.active.col - 1];
  tile.status = 'closed';
  tile.result = result;
  state.active = null;
  state.completed += 1;
  state.picker = (state.picker + 1) % state.teams.length;
  state.finished = state.board.tiles.every((line) => line.every((t) => t.status === 'closed'));
}

/**
 * Checks `choice` against `question` for the open tile. Returns { state, outcome }.
 * The correct answer is only revealed once the tile closes.
 */
export function submitAnswer(state, team, choice, question) {
  if (state.finished) throw new RuleError('game_over', 'This game is over.');
  if (!state.active) throw new RuleError('no_open_question', 'Pick a question on the board first.');
  if (team !== state.active.answering) {
    throw new RuleError('not_your_turn', `It is ${state.teams[state.active.answering].name}'s turn to answer.`);
  }
  const option = typeof choice === 'string' ? choice.trim().toUpperCase() : '';
  if (!OPTIONS.includes(option)) throw new RuleError('invalid_option', 'Choose one of the options A, B, C or D.');
  const tile = tileAt(state, state.active.row, state.active.col);
  if (!question || question.id !== tile.questionId) {
    throw new RuleError('wrong_question', 'That answer is for a different question.');
  }

  const next = clone(state);
  const correct = option === question.correct;
  const n = next.teams.length;

  if (correct) {
    next.teams[team].score += tile.points;
    closeTile(next, { answeredBy: team, correct: true, points: tile.points });
    return {
      state: next,
      outcome: {
        correct: true,
        pointsAwarded: tile.points,
        tileClosed: true,
        correctAnswer: question.correct,
        nextTeam: null,
        steal: false,
        nextPicker: next.picker,
      },
    };
  }

  next.active.tried.push(team);
  // Remaining teams get one chance each, in order, starting after the current answering team.
  let following = null;
  for (let step = 1; step < n; step++) {
    const candidate = (team + step) % n;
    if (!next.active.tried.includes(candidate)) {
      following = candidate;
      break;
    }
  }

  if (following === null) {
    closeTile(next, { answeredBy: null, correct: false, points: 0 });
    return {
      state: next,
      outcome: {
        correct: false,
        pointsAwarded: 0,
        tileClosed: true,
        correctAnswer: question.correct,
        nextTeam: null,
        steal: false,
        nextPicker: next.picker,
      },
    };
  }

  next.active.answering = following;
  return {
    state: next,
    outcome: {
      correct: false,
      pointsAwarded: 0,
      tileClosed: false,
      correctAnswer: null,
      nextTeam: following,
      steal: true,
      nextPicker: null,
    },
  };
}

/** Ends the game (all tiles done or Exit confirmed). An unanswered open question is discarded. */
export function endGame(state) {
  const next = clone(state);
  next.active = null;
  next.finished = true;
  return next;
}

export function results(state) {
  const top = Math.max(...state.teams.map((t) => t.score));
  const winners = state.teams.filter((t) => t.score === top).map((t) => t.name);
  return {
    mode: state.mode,
    scores: state.teams.map(({ name, score }) => ({ name, score })),
    winners,
    tie: winners.length > 1,
    completed: state.completed,
    total: state.board.tiles.flat().length,
  };
}
