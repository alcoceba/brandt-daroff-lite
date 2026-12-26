import type { BrowserFamily, FeedbackRating, FeedbackState } from '@/types';

export const FEEDBACK_RATINGS: readonly FeedbackRating[] = ['great', 'good', 'okay', 'bad'];

export const FEEDBACK_TRIGGER_OPEN_COUNT = 3;

export const FEEDBACK_REQUEST_TIMEOUT_MS = 4000;

export const DEFAULT_FEEDBACK_ENDPOINT = 'https://brandt-daroff-lite-feedback.megatxi.workers.dev/vote';

export const FEEDBACK_ENDPOINT =
  (import.meta.env.VITE_FEEDBACK_ENDPOINT as string | undefined)?.trim() || DEFAULT_FEEDBACK_ENDPOINT;

export const APP_VERSION = '0.1.0';

const VALID_RATINGS = new Set<string>(FEEDBACK_RATINGS);
const VERSION_REGEX = /^\d{1,2}\.\d{1,2}\.\d{1,2}$/;

export function isValidRating(rating: unknown): rating is FeedbackRating {
  return typeof rating === 'string' && VALID_RATINGS.has(rating);
}

export function shouldAutoOpenFeedback(
  state: FeedbackState,
  threshold = FEEDBACK_TRIGGER_OPEN_COUNT,
): boolean {
  return Boolean(
    state.openCount >= threshold && !state.submitted && !state.dismissed && !state.rating,
  );
}

export function detectBrowserFamily(
  nav: Pick<Navigator, 'userAgent'> | null = typeof navigator !== 'undefined' ? navigator : null,
): BrowserFamily {
  const ua = nav?.userAgent ?? '';
  if (!ua) return 'other-web';
  if (/Edg\//i.test(ua)) return 'edge-web';
  if (/Firefox\//i.test(ua)) return 'firefox-web';
  if (/Chrome\//i.test(ua) || /CriOS\//i.test(ua)) return 'chrome-web';
  if (/Safari\//i.test(ua)) return 'safari-web';
  return 'other-web';
}

export function buildFeedbackPayload({
  rating,
  version = APP_VERSION,
  browser = detectBrowserFamily(),
}: {
  rating: FeedbackRating;
  version?: string;
  browser?: BrowserFamily;
}) {
  return {
    rating,
    version: VERSION_REGEX.test(version) ? version : APP_VERSION,
    browser,
  };
}

export async function submitAnonymousFeedback({
  rating,
  version = APP_VERSION,
  browser,
  endpoint = FEEDBACK_ENDPOINT,
  fetchImpl = typeof fetch === 'function' ? fetch : null,
  timeoutMs = FEEDBACK_REQUEST_TIMEOUT_MS,
}: {
  rating: FeedbackRating;
  version?: string;
  browser?: BrowserFamily;
  endpoint?: string;
  fetchImpl?: typeof fetch | null;
  timeoutMs?: number;
}): Promise<{ sent: boolean }> {
  const trimmedEndpoint = endpoint.trim();
  if (!isValidRating(rating) || !trimmedEndpoint || !fetchImpl) {
    return { sent: false };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetchImpl(trimmedEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      body: JSON.stringify(buildFeedbackPayload({ rating, version, browser })),
      ...(controller ? { signal: controller.signal } : {}),
    });
    return { sent: Boolean(response?.ok) };
  } catch {
    return { sent: false };
  } finally {
    if (timeoutId !== null) {
      clearTimeout(timeoutId);
    }
  }
}
