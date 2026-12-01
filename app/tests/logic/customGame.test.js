import { DEFAULT_CUSTOM, previewText, updateSettings } from '../../src/logic/customGame';

describe('custom game settings', () => {
  it('starts with all four categories, 3 rows, mixed difficulty', () => {
    expect(DEFAULT_CUSTOM).toEqual({
      categories: ['Events', 'People', 'Places', 'Miscellaneous'],
      rows: 3,
      difficulty: 'mixed',
      name: '',
    });
  });

  it('describes the board size', () => {
    expect(previewText(['Events', 'People', 'Places'], 2)).toBe('3 categories x 2 rows = 6 tiles');
    expect(previewText(['Events', 'People'], 1)).toBe('2 categories x 1 row = 2 tiles');
    expect(previewText(['Events'], 3)).toBe('1 category x 3 rows = 3 tiles');
  });

  it('changing one setting keeps all the others', () => {
    const base = { categories: ['Events', 'Places'], rows: 2, difficulty: 'hard', name: 'Quiz' };
    expect(updateSettings(base, { rows: 1 })).toEqual({ ...base, rows: 1 });
    expect(updateSettings(base, { difficulty: 'easy' })).toEqual({ ...base, difficulty: 'easy' });
    expect(updateSettings(base, { name: 'New' })).toEqual({ ...base, name: 'New' });
  });

  it('toggling a category keeps the standard column order', () => {
    const base = { ...DEFAULT_CUSTOM, categories: ['Events', 'Places'] };
    expect(updateSettings(base, { toggleCategory: 'People' }).categories).toEqual(['Events', 'People', 'Places']);
    expect(updateSettings(base, { toggleCategory: 'Events' }).categories).toEqual(['Places']);
  });

  it('does not mutate the previous settings', () => {
    const base = { ...DEFAULT_CUSTOM, categories: ['Events'] };
    updateSettings(base, { toggleCategory: 'People' });
    expect(base.categories).toEqual(['Events']);
  });
});
