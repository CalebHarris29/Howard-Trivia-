import { FACT_TIMEOUT_MS, factUrl, fetchFact } from '../../src/logic/facts';

const okResponse = (body) => ({ ok: true, status: 200, json: async () => body });

describe('fetchFact (Wikipedia REST summary, 3 second timeout, always resolves)', () => {
  it('uses a 3 second timeout', () => {
    expect(FACT_TIMEOUT_MS).toBe(3000);
  });

  it('builds the summary URL from the page title', () => {
    expect(factUrl('Howard University')).toBe('https://en.wikipedia.org/api/rest_v1/page/summary/Howard_University');
    expect(factUrl("Founders' Library")).toBe(
      'https://en.wikipedia.org/api/rest_v1/page/summary/Founders\'_Library'.replace("'", '%27'),
    );
  });

  it('returns the extract on success', async () => {
    const fetchImpl = vi.fn(async () =>
      okResponse({
        title: 'Howard University',
        extract: 'Howard University is a private, historically black research university.',
        content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Howard_University' } },
      }),
    );
    const fact = await fetchFact('Howard University', { fetchImpl });
    expect(fact).toEqual({
      status: 'ok',
      title: 'Howard University',
      text: 'Howard University is a private, historically black research university.',
      url: 'https://en.wikipedia.org/wiki/Howard_University',
    });
    expect(fetchImpl).toHaveBeenCalledWith(
      'https://en.wikipedia.org/api/rest_v1/page/summary/Howard_University',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  it('uses the topic as the title and no link when the summary omits them', async () => {
    const fetchImpl = vi.fn(async () => okResponse({ extract: 'Some text.' }));
    expect(await fetchFact('Howard University', { fetchImpl })).toEqual({
      status: 'ok',
      title: 'Howard University',
      text: 'Some text.',
      url: null,
    });
  });

  it('falls back on an HTTP error', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: false, status: 404, json: async () => ({}) }));
    expect(await fetchFact('Nope', { fetchImpl })).toMatchObject({ status: 'fallback' });
  });

  it('falls back on a network error', async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    });
    expect(await fetchFact('X', { fetchImpl })).toMatchObject({ status: 'fallback' });
  });

  it('falls back when the response has no extract', async () => {
    const fetchImpl = vi.fn(async () => okResponse({ title: 'X' }));
    expect(await fetchFact('X', { fetchImpl })).toMatchObject({ status: 'fallback' });
  });

  it('falls back on invalid JSON', async () => {
    const fetchImpl = vi.fn(async () => ({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad'); } }));
    expect(await fetchFact('X', { fetchImpl })).toMatchObject({ status: 'fallback' });
  });

  it('falls back after the timeout and aborts the request', async () => {
    vi.useFakeTimers();
    let signal;
    const fetchImpl = vi.fn((url, opts) => {
      signal = opts.signal;
      return new Promise((_, reject) => opts.signal.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError'))));
    });
    const p = fetchFact('Slow', { fetchImpl });
    await vi.advanceTimersByTimeAsync(3000);
    expect(await p).toMatchObject({ status: 'fallback' });
    expect(signal.aborted).toBe(true);
    vi.useRealTimers();
  });

  it('falls back without calling the network when there is no topic', async () => {
    const fetchImpl = vi.fn();
    expect(await fetchFact('', { fetchImpl })).toMatchObject({ status: 'fallback' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('the fallback message keeps the player moving', async () => {
    const fact = await fetchFact('', { fetchImpl: vi.fn() });
    expect(fact.text).toMatch(/keep playing/i);
  });
});
