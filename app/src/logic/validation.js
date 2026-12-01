// Input validation shared by every setup screen. Returns plain objects; never throws.
import { BLOCKLIST } from '../data/blocklist';
import { CATEGORIES, DIFFICULTY_MODES, MAX_CATEGORIES, MAX_ROWS, MIN_CATEGORIES, MIN_ROWS } from './board';
import { MAX_TEAMS, MIN_TEAMS } from './game';
import { strings } from '../strings';

export const NAME_MAX = 20;
export const GAME_NAME_MAX = 50;
const ALLOWED = /^[A-Za-z0-9 _.'-]+$/;
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };
const BLOCKED = new Set(BLOCKLIST);

const fail = (code, message) => ({ ok: false, code, message });

/** Whole words, with spaced-out single letters joined back together ("d-a-m-n" -> "damn"). */
function candidateWords(value) {
  const tokens = value
    .toLowerCase()
    .replace(/[013457]/g, (d) => LEET[d])
    .split(/[\s_.'-]+/)
    .filter(Boolean);
  const words = [];
  let run = '';
  for (const t of tokens) {
    if (t.length === 1) {
      run += t;
    } else {
      if (run) words.push(run);
      run = '';
      words.push(t);
    }
  }
  if (run) words.push(run);
  return words;
}

function isBlocked(value) {
  return candidateWords(value).some((w) => BLOCKED.has(w) || (w.endsWith('s') && BLOCKED.has(w.slice(0, -1))));
}

function checkText(raw, max, { required }) {
  if (typeof raw !== 'string' || raw.trim() === '') {
    return required ? fail('required', strings.errors.nameRequired) : { ok: true, value: '' };
  }
  const value = raw.trim();
  if (!ALLOWED.test(value)) return fail('invalid_characters', strings.errors.invalidCharacters);
  if (value.length > max) return fail('too_long', strings.errors.tooLong(max, value.length));
  if (isBlocked(value)) return fail('blocked', strings.errors.blocked);
  return { ok: true, value };
}

/** Player or team name: 1-20 characters, letters, digits, spaces and _ . ' - only. */
export function validateName(raw) {
  return checkText(raw, NAME_MAX, { required: true });
}

/** Optional custom game name, up to 50 characters. */
export function validateGameName(raw) {
  return checkText(raw, GAME_NAME_MAX, { required: false });
}

/** 2-4 team names, each valid and all different (ignoring case and outer spaces). */
export function validateTeamNames(names) {
  if (!Array.isArray(names) || names.length < MIN_TEAMS || names.length > MAX_TEAMS) {
    return { ...fail('team_count', strings.errors.teamCount(MIN_TEAMS, MAX_TEAMS)), errors: [] };
  }
  const seen = new Map();
  const errors = names.map((raw) => {
    const r = validateName(raw);
    if (!r.ok) return { code: r.code, message: r.message };
    const key = r.value.toLowerCase();
    if (seen.has(key)) return { code: 'duplicate', message: strings.errors.duplicateTeam(r.value) };
    seen.set(key, true);
    return null;
  });
  if (errors.some(Boolean)) {
    return { ok: false, code: 'invalid_teams', message: strings.errors.fixTeams, errors };
  }
  return { ok: true, value: names.map((n) => n.trim()), errors: [] };
}

/** Create Your Own settings. Returns field-level messages. */
export function validateCustomSettings({ categories, rows, difficulty, name }) {
  const errors = {};
  const cats = Array.isArray(categories) ? categories : [];
  if (cats.length < MIN_CATEGORIES || cats.length > MAX_CATEGORIES || !cats.every((c) => CATEGORIES.includes(c))) {
    errors.categories = strings.errors.categories(MIN_CATEGORIES, MAX_CATEGORIES);
  }
  if (!Number.isInteger(rows) || rows < MIN_ROWS || rows > MAX_ROWS) {
    errors.rows = strings.errors.rows(MIN_ROWS, MAX_ROWS);
  }
  if (!DIFFICULTY_MODES.includes(difficulty)) errors.difficulty = strings.errors.difficulty;
  const n = validateGameName(name);
  if (!n.ok) errors.name = n.message;
  return { ok: Object.keys(errors).length === 0, errors };
}
