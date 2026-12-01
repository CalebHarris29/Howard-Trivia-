// Create Your Own settings helpers.
import { CATEGORIES, defaultSettings } from './board';
import { strings } from '../strings';

export const DEFAULT_CUSTOM = defaultSettings();

export function previewText(categories, rows) {
  return strings.custom.preview(categories.length, rows);
}

/**
 * Applies one change and keeps every other setting.
 * `toggleCategory` adds or removes a category and keeps the standard column order.
 */
export function updateSettings(settings, patch) {
  const { toggleCategory, ...rest } = patch;
  const next = { ...settings, ...rest, categories: [...settings.categories] };
  if (toggleCategory) {
    const has = next.categories.includes(toggleCategory);
    const chosen = has ? next.categories.filter((c) => c !== toggleCategory) : [...next.categories, toggleCategory];
    next.categories = CATEGORIES.filter((c) => chosen.includes(c));
  }
  return next;
}
