import { describe, it, expect, vi } from 'vitest';
import {
  APP_VERSION,
  buildFeedbackPayload,
  detectBrowserFamily,
  isValidRating,
  shouldAutoOpenFeedback,
  submitAnonymousFeedback,
} from './feedback';

describe('feedback utilities', () => {
  it('validates allowed ratings', () => {
    expect(isValidRating('great')).toBe(true);
    expect(isValidRating('bad')).toBe(true);
    expect(isValidRating('invalid')).toBe(false);
    expect(isValidRating(null)).toBe(false);
  });

  it('determines when to auto-open feedback prompt', () => {
    expect(
      shouldAutoOpenFeedback({ openCount: 2, submitted: false, dismissed: false, rating: null }),
    ).toBe(false);
    expect(
      shouldAutoOpenFeedback({ openCount: 3, submitted: false, dismissed: false, rating: null }),
    ).toBe(true);
    expect(
      shouldAutoOpenFeedback({ openCount: 5, submitted: true, dismissed: false, rating: 'great' }),
    ).toBe(false);
    expect(
      shouldAutoOpenFeedback({ openCount: 5, submitted: false, dismissed: true, rating: null }),
    ).toBe(false);
  });

  it('detects browser families safely without exposing UA strings', () => {
    expect(detectBrowserFamily({ userAgent: 'Mozilla/5.0 Edg/130.0' })).toBe('edge-web');
    expect(detectBrowserFamily({ userAgent: 'Mozilla/5.0 Firefox/131.0' })).toBe('firefox-web');
    expect(detectBrowserFamily({ userAgent: 'Mozilla/5.0 Chrome/130.0 Safari/537.36' })).toBe(
      'chrome-web',
    );
    expect(detectBrowserFamily({ userAgent: 'Mozilla/5.0 CriOS/130.0 Mobile' })).toBe('chrome-web');
    expect(detectBrowserFamily({ userAgent: 'Mozilla/5.0 Version/17.0 Safari/605.1.15' })).toBe(
      'safari-web',
    );
    expect(detectBrowserFamily({ userAgent: 'CustomAgent/1.0' })).toBe('other-web');
    expect(detectBrowserFamily({ userAgent: '' })).toBe('other-web');
    expect(detectBrowserFamily(null)).toBe('other-web');
  });

  it('builds sanitized payloads with fallback version', () => {
    expect(buildFeedbackPayload({ rating: 'good', version: '1.2.3', browser: 'firefox-web' })).toEqual({
      rating: 'good',
      version: '1.2.3',
      browser: 'firefox-web',
    });
    expect(buildFeedbackPayload({ rating: 'bad', version: 'invalid', browser: 'chrome-web' })).toEqual({
      rating: 'bad',
      version: APP_VERSION,
      browser: 'chrome-web',
    });
  });

  it('submits anonymous feedback via POST with credentials omit and handles failures', async () => {
    const okFetch = vi.fn().mockResolvedValue({ ok: true });
    const res = await submitAnonymousFeedback({
      rating: 'great',
      version: '0.1.0',
      browser: 'chrome-web',
      endpoint: 'https://example.workers.dev/vote',
      fetchImpl: okFetch,
    });
    expect(res).toEqual({ sent: true });
    expect(okFetch).toHaveBeenCalledWith(
      'https://example.workers.dev/vote',
      expect.objectContaining({
        method: 'POST',
        credentials: 'omit',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating: 'great', version: '0.1.0', browser: 'chrome-web' }),
      }),
    );

    const errFetch = vi.fn().mockRejectedValue(new Error('offline'));
    expect(
      await submitAnonymousFeedback({
        rating: 'good',
        endpoint: 'https://example.workers.dev/vote',
        fetchImpl: errFetch,
      }),
    ).toEqual({ sent: false });

    expect(
      await submitAnonymousFeedback({
        rating: 'good',
        endpoint: '   ',
        fetchImpl: okFetch,
      }),
    ).toEqual({ sent: false });

    expect(
      await submitAnonymousFeedback({
        rating: 'good',
        endpoint: 'https://example.workers.dev/vote',
        fetchImpl: null,
      }),
    ).toEqual({ sent: false });

    vi.useFakeTimers();
    const hangingFetch = vi.fn(
      (_url: RequestInfo | URL, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const pendingPromise = submitAnonymousFeedback({
      rating: 'great',
      endpoint: 'https://example.workers.dev/vote',
      fetchImpl: hangingFetch,
      timeoutMs: 100,
    });
    vi.advanceTimersByTime(150);
    expect(await pendingPromise).toEqual({ sent: false });
    vi.useRealTimers();
  });
});
