import { CATEGORIES, DIFFICULTIES } from '../../src/logic/board';

/** Synthetic bank: `perCell` questions for every category x difficulty. Correct answer is always "B". */
export function makeBank(perCell = 3, categories = CATEGORIES) {
  const bank = [];
  for (const category of categories) {
    for (const difficulty of DIFFICULTIES) {
      for (let i = 1; i <= perCell; i++) {
        bank.push({
          id: `${category}-${difficulty}-${i}`.toLowerCase(),
          category,
          difficulty,
          text: `${category} ${difficulty} question ${i}?`,
          options: { A: 'a', B: 'b', C: 'c', D: 'd' },
          correct: 'B',
          factTopic: 'Howard University',
        });
      }
    }
  }
  return bank;
}

/** Deterministic random source for board building. */
export function seeded(seed = 1) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}
