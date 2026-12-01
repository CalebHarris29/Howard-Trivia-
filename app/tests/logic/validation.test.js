import {
  NAME_MAX,
  validateCustomSettings,
  validateGameName,
  validateName,
  validateTeamNames,
} from '../../src/logic/validation';

describe('validateName', () => {
  it('accepts 1 character', () => {
    expect(validateName('a')).toEqual({ ok: true, value: 'a' });
  });

  it('accepts exactly 20 characters', () => {
    expect(validateName('a'.repeat(NAME_MAX))).toEqual({ ok: true, value: 'a'.repeat(20) });
  });

  it('rejects 21 characters', () => {
    expect(validateName('a'.repeat(21))).toMatchObject({ ok: false, code: 'too_long' });
  });

  it.each(['', '   ', null, undefined, 42])('rejects empty or missing %j', (v) => {
    expect(validateName(v)).toMatchObject({ ok: false, code: 'required' });
  });

  it('trims outer spaces', () => {
    expect(validateName('  Lady Bison ')).toEqual({ ok: true, value: 'Lady Bison' });
  });

  it("accepts letters, digits, spaces and _ . ' -", () => {
    expect(validateName("O'Neal_Jr.-2 x")).toMatchObject({ ok: true });
  });

  it.each(['<script>alert(1)</script>', '<b>', 'a&b', 'x@y', 'semi;colon', 'slash/', 'team🔥', 'tab\there'])(
    'rejects script text, symbols and emoji: %j',
    (v) => {
      expect(validateName(v)).toMatchObject({ ok: false, code: 'invalid_characters' });
    },
  );

  it('rejects names on the blocklist, including disguised ones', () => {
    expect(validateName('damn')).toMatchObject({ ok: false, code: 'blocked' });
    expect(validateName('D-A-M-N team')).toMatchObject({ ok: false, code: 'blocked' });
  });

  it('does not block innocent names that merely contain short fragments', () => {
    expect(validateName('Hassan')).toMatchObject({ ok: true });
    expect(validateName('Scunthorpe')).toMatchObject({ ok: true });
  });

  it('every error explains how to fix it', () => {
    for (const v of ['', 'a'.repeat(21), '<b>', 'damn']) {
      const r = validateName(v);
      expect(r.message.length).toBeGreaterThan(10);
    }
    expect(validateName('<b>').message).toMatch(/letters/);
  });
});

describe('validateTeamNames', () => {
  it.each([2, 3, 4])('accepts %i distinct teams', (n) => {
    const names = Array.from({ length: n }, (_, i) => `Team ${i + 1}`);
    expect(validateTeamNames(names)).toEqual({ ok: true, value: names, errors: [] });
  });

  it.each([1, 5])('rejects %i teams', (n) => {
    const names = Array.from({ length: n }, (_, i) => `T${i}`);
    expect(validateTeamNames(names)).toMatchObject({ ok: false, code: 'team_count' });
  });

  it('rejects duplicates, ignoring case and outer spaces, and points at the repeat', () => {
    const r = validateTeamNames(['Bison', ' bison ']);
    expect(r.ok).toBe(false);
    expect(r.errors[1]).toMatchObject({ code: 'duplicate' });
    expect(r.errors[0]).toBeNull();
  });

  it('reports each invalid team by position', () => {
    const r = validateTeamNames(['Good', '', '<x>']);
    expect(r.errors.map((e) => e && e.code)).toEqual([null, 'required', 'invalid_characters']);
  });

  it('returns trimmed names', () => {
    expect(validateTeamNames([' A ', 'B']).value).toEqual(['A', 'B']);
  });
});

describe('validateGameName (optional, up to 50 characters)', () => {
  it('empty is fine', () => {
    expect(validateGameName('')).toEqual({ ok: true, value: '' });
    expect(validateGameName(undefined)).toEqual({ ok: true, value: '' });
  });

  it('accepts 50 and rejects 51 characters', () => {
    expect(validateGameName('g'.repeat(50))).toMatchObject({ ok: true });
    expect(validateGameName('g'.repeat(51))).toMatchObject({ ok: false, code: 'too_long' });
  });

  it('applies the same character and blocklist rules', () => {
    expect(validateGameName('<i>x</i>')).toMatchObject({ ok: false, code: 'invalid_characters' });
    expect(validateGameName('damn game')).toMatchObject({ ok: false, code: 'blocked' });
  });
});

describe('validateCustomSettings', () => {
  const ok = { categories: ['Events', 'People'], rows: 2, difficulty: 'mixed', name: '' };

  it('accepts valid settings', () => {
    expect(validateCustomSettings(ok)).toEqual({ ok: true, errors: {} });
  });

  it('requires 2 to 4 categories', () => {
    expect(validateCustomSettings({ ...ok, categories: ['Events'] }).errors.categories).toMatch(/at least 2/);
    expect(validateCustomSettings({ ...ok, categories: [] }).ok).toBe(false);
  });

  it('requires 1 to 3 rows', () => {
    expect(validateCustomSettings({ ...ok, rows: 4 }).errors.rows).toBeDefined();
    expect(validateCustomSettings({ ...ok, rows: 0 }).errors.rows).toBeDefined();
  });

  it('requires a known difficulty', () => {
    expect(validateCustomSettings({ ...ok, difficulty: 'extreme' }).errors.difficulty).toBeDefined();
  });

  it('checks the game name', () => {
    expect(validateCustomSettings({ ...ok, name: '<x>' }).errors.name).toMatch(/letters/);
  });
});
