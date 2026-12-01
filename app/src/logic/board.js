// Board construction. Categories are columns; rows are difficulty levels.
import { BoardError } from './errors';

export { BoardError };

export const CATEGORIES = ['Events', 'People', 'Places', 'Miscellaneous'];
export const DIFFICULTIES = ['easy', 'medium', 'hard'];
export const DIFFICULTY_MODES = ['mixed', ...DIFFICULTIES];
export const POINTS = { easy: 100, medium: 200, hard: 300 };
export const DEFAULT_ROWS = 3;
export const MIN_CATEGORIES = 2;
export const MAX_CATEGORIES = 4;
export const MIN_ROWS = 1;
export const MAX_ROWS = 3;

export const tileCount = (categories, rows) => categories * rows;

/** Mixed: row 1 easy, row 2 medium, row 3 hard. Otherwise every row uses the chosen level. */
export function difficultyForRow(row, mode = 'mixed') {
  return mode === 'mixed' ? DIFFICULTIES[row - 1] : mode;
}

export function defaultSettings() {
  return { categories: [...CATEGORIES], rows: DEFAULT_ROWS, difficulty: 'mixed', name: '' };
}

function checkSettings({ categories, rows, difficulty }) {
  const valid =
    Array.isArray(categories) &&
    categories.length >= MIN_CATEGORIES &&
    categories.length <= MAX_CATEGORIES &&
    new Set(categories).size === categories.length &&
    categories.every((c) => CATEGORIES.includes(c));
  if (!valid) throw new BoardError('bad_categories', `Choose ${MIN_CATEGORIES} to ${MAX_CATEGORIES} different categories.`);
  if (!Number.isInteger(rows) || rows < MIN_ROWS || rows > MAX_ROWS) {
    throw new BoardError('bad_rows', `Choose ${MIN_ROWS} to ${MAX_ROWS} rows.`);
  }
  if (!DIFFICULTY_MODES.includes(difficulty)) {
    throw new BoardError('bad_difficulty', `Choose a difficulty: ${DIFFICULTY_MODES.join(', ')}.`);
  }
}

/**
 * Builds a board for the settings, drawing one unused question per cell.
 * `random` is injectable for deterministic tests.
 */
export function buildBoard(settings, bank, random = Math.random) {
  checkSettings(settings);
  const { categories, rows, difficulty, name = '' } = settings;
  const used = new Set();
  const tiles = [];
  for (let row = 1; row <= rows; row++) {
    const level = difficultyForRow(row, difficulty);
    const line = [];
    categories.forEach((category, i) => {
      const pool = bank.filter((q) => q.category === category && q.difficulty === level && !used.has(q.id));
      if (pool.length === 0) {
        throw new BoardError(
          'not_enough_questions',
          `Not enough ${level} questions in ${category} for this board. Choose fewer rows or another difficulty.`,
        );
      }
      const q = pool[Math.floor(random() * pool.length)];
      used.add(q.id);
      line.push({
        row,
        col: i + 1,
        category,
        difficulty: level,
        points: POINTS[level],
        questionId: q.id,
        status: 'open',
        result: null,
      });
    });
    tiles.push(line);
  }
  return { name, categories: [...categories], rows, difficulty, tiles };
}
