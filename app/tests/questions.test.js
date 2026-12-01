import bank from '../src/data/questions.json';
import { CATEGORIES, DIFFICULTIES, buildBoard, defaultSettings } from '../src/logic/board';

describe('question bank integrity', () => {
  it('has exactly 36 questions: 4 categories x 3 difficulties x 3', () => {
    expect(bank).toHaveLength(36);
    for (const c of CATEGORIES) {
      for (const d of DIFFICULTIES) {
        expect(bank.filter((q) => q.category === c && q.difficulty === d)).toHaveLength(3);
      }
    }
  });

  it('every question has the required shape', () => {
    for (const q of bank) {
      expect(Object.keys(q).sort()).toEqual(['category', 'correct', 'difficulty', 'factTopic', 'id', 'options', 'text']);
      expect(q.text.trim().length).toBeGreaterThan(10);
      expect(Object.keys(q.options)).toEqual(['A', 'B', 'C', 'D']);
      expect(['A', 'B', 'C', 'D']).toContain(q.correct);
      expect(q.factTopic.trim().length).toBeGreaterThan(0);
    }
  });

  it('ids are unique', () => {
    expect(new Set(bank.map((q) => q.id)).size).toBe(bank.length);
  });

  it('options within a question are distinct and non-empty', () => {
    for (const q of bank) {
      const values = Object.values(q.options).map((o) => o.trim().toLowerCase());
      expect(values.every(Boolean)).toBe(true);
      expect(new Set(values).size).toBe(4);
    }
  });

  it('the easy questions in the first column never have "A" as the answer (Selenium relies on it)', () => {
    const firstColumn = defaultSettings().categories[0];
    const easyFirst = bank.filter((q) => q.category === firstColumn && q.difficulty === 'easy');
    expect(easyFirst.length).toBeGreaterThan(0);
    easyFirst.forEach((q) => expect(q.correct).not.toBe('A'));
  });

  it('correct letters are varied across the bank', () => {
    const counts = { A: 0, B: 0, C: 0, D: 0 };
    bank.forEach((q) => counts[q.correct]++);
    Object.values(counts).forEach((n) => expect(n).toBeGreaterThanOrEqual(6));
  });

  it('can fill the default board and every custom size and difficulty', () => {
    expect(buildBoard(defaultSettings(), bank).tiles.flat()).toHaveLength(12);
    for (const difficulty of ['mixed', ...DIFFICULTIES]) {
      expect(() => buildBoard({ categories: CATEGORIES, rows: 3, difficulty }, bank)).not.toThrow();
    }
  });

  it('no question text contains HTML', () => {
    for (const q of bank) {
      expect(q.text).not.toMatch(/[<>]/);
      Object.values(q.options).forEach((o) => expect(o).not.toMatch(/[<>]/));
    }
  });
});
