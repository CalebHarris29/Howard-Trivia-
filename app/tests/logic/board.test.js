import {
  BoardError,
  CATEGORIES,
  DEFAULT_ROWS,
  POINTS,
  buildBoard,
  defaultSettings,
  difficultyForRow,
  tileCount,
} from '../../src/logic/board';
import { makeBank, seeded } from './fixtures';

const byId = (bank) => Object.fromEntries(bank.map((q) => [q.id, q]));

describe('points and difficulty', () => {
  it('maps difficulty to points', () => {
    expect(POINTS).toEqual({ easy: 100, medium: 200, hard: 300 });
  });

  it('mixed boards use easy, medium, hard by row', () => {
    expect([1, 2, 3].map((r) => difficultyForRow(r, 'mixed'))).toEqual(['easy', 'medium', 'hard']);
  });

  it('single-difficulty boards use that level on every row', () => {
    expect([1, 2, 3].map((r) => difficultyForRow(r, 'hard'))).toEqual(['hard', 'hard', 'hard']);
  });

  it('counts tiles', () => {
    expect(tileCount(3, 2)).toBe(6);
  });
});

describe('default board', () => {
  const bank = makeBank();
  const board = buildBoard(defaultSettings(), bank, seeded(1));

  it('is 4 categories x 3 rows = 12 tiles', () => {
    expect(board.categories).toEqual(CATEGORIES);
    expect(board.rows).toBe(DEFAULT_ROWS);
    expect(board.tiles).toHaveLength(3);
    board.tiles.forEach((row) => expect(row).toHaveLength(4));
  });

  it('rows are easy 100, medium 200, hard 300', () => {
    expect(board.tiles.map((row) => row[0].points)).toEqual([100, 200, 300]);
    expect(board.tiles.map((row) => row[0].difficulty)).toEqual(['easy', 'medium', 'hard']);
  });

  it('each tile question matches its column category and row difficulty', () => {
    const q = byId(bank);
    board.tiles.flat().forEach((t) => {
      expect(q[t.questionId].category).toBe(t.category);
      expect(q[t.questionId].difficulty).toBe(t.difficulty);
    });
  });

  it('tiles start open with 1-based coordinates', () => {
    const t = board.tiles[1][2];
    expect(t).toMatchObject({ row: 2, col: 3, status: 'open', result: null, category: 'Places' });
  });

  it('never repeats a question', () => {
    const ids = board.tiles.flat().map((t) => t.questionId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('is deterministic for a given random source', () => {
    expect(buildBoard(defaultSettings(), bank, seeded(9))).toEqual(buildBoard(defaultSettings(), bank, seeded(9)));
  });
});

describe('custom boards', () => {
  const bank = makeBank();

  it('matches selected categories in the order given', () => {
    const b = buildBoard({ categories: ['Places', 'Events'], rows: 2, difficulty: 'mixed' }, bank, seeded(2));
    expect(b.categories).toEqual(['Places', 'Events']);
    expect(b.tiles).toHaveLength(2);
    expect(b.tiles[0].map((t) => t.category)).toEqual(['Places', 'Events']);
  });

  it('supports every size from 2x1 to 4x3', () => {
    for (let cols = 2; cols <= 4; cols++) {
      for (let rows = 1; rows <= 3; rows++) {
        const b = buildBoard({ categories: CATEGORIES.slice(0, cols), rows, difficulty: 'mixed' }, bank, seeded(3));
        expect(b.tiles.flat()).toHaveLength(cols * rows);
      }
    }
  });

  it('single difficulty: every tile uses that level and its points', () => {
    const b = buildBoard({ categories: CATEGORIES, rows: 3, difficulty: 'easy' }, bank, seeded(4));
    b.tiles.flat().forEach((t) => {
      expect(t.difficulty).toBe('easy');
      expect(t.points).toBe(100);
    });
  });

  it('keeps the optional game name', () => {
    const b = buildBoard({ categories: CATEGORIES, rows: 1, difficulty: 'mixed', name: 'Friday night' }, bank, seeded(1));
    expect(b.name).toBe('Friday night');
  });

  it.each([
    [['Events'], 'bad_categories'],
    [['Events', 'Events'], 'bad_categories'],
    [['Events', 'Sports'], 'bad_categories'],
    [[...CATEGORIES, 'Events'], 'bad_categories'],
  ])('rejects categories %j', (categories, code) => {
    expect(() => buildBoard({ categories, rows: 2, difficulty: 'mixed' }, bank)).toThrow(BoardError);
    try {
      buildBoard({ categories, rows: 2, difficulty: 'mixed' }, bank);
    } catch (e) {
      expect(e.code).toBe(code);
    }
  });

  it.each([0, 4, 1.5, '2'])('rejects rows = %j', (rows) => {
    expect(() => buildBoard({ categories: CATEGORIES, rows, difficulty: 'mixed' }, bank)).toThrow(
      expect.objectContaining({ code: 'bad_rows' }),
    );
  });

  it('rejects an unknown difficulty', () => {
    expect(() => buildBoard({ categories: CATEGORIES, rows: 2, difficulty: 'impossible' }, bank)).toThrow(
      expect.objectContaining({ code: 'bad_difficulty' }),
    );
  });

  it('requires a question for every cell and names the missing one', () => {
    const thin = bank.filter((q) => !(q.category === 'People' && q.difficulty === 'hard'));
    expect(() => buildBoard(defaultSettings(), thin)).toThrow(
      expect.objectContaining({ code: 'not_enough_questions', message: expect.stringContaining('People') }),
    );
  });

  it('a single-difficulty board needs enough questions at that level', () => {
    const small = makeBank(2);
    expect(() => buildBoard({ categories: CATEGORIES, rows: 3, difficulty: 'hard' }, small)).toThrow(
      expect.objectContaining({ code: 'not_enough_questions' }),
    );
  });
});
