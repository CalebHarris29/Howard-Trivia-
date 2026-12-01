// Extra facts (FR7): Wikipedia REST page summary. Free, no key, CORS-enabled.
// Always resolves: on any failure or after 3 seconds it returns a friendly fallback so play continues.
import { strings } from '../strings';

export const FACT_TIMEOUT_MS = 3000;
const BASE = 'https://en.wikipedia.org/api/rest_v1/page/summary/';

export function factUrl(topic) {
  return BASE + encodeURIComponent(topic.trim().replace(/ /g, '_')).replace(/'/g, '%27');
}

const fallback = () => ({ status: 'fallback', title: null, text: strings.facts.fallback, url: null });

export async function fetchFact(topic, { fetchImpl = globalThis.fetch, timeoutMs = FACT_TIMEOUT_MS } = {}) {
  if (typeof topic !== 'string' || topic.trim() === '') return fallback();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(factUrl(topic), { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!res.ok) return fallback();
    const body = await res.json();
    if (!body || typeof body.extract !== 'string' || body.extract.trim() === '') return fallback();
    return {
      status: 'ok',
      title: body.title ?? topic,
      text: body.extract,
      url: body.content_urls?.desktop?.page ?? null,
    };
  } catch {
    return fallback();
  } finally {
    clearTimeout(timer);
  }
}
