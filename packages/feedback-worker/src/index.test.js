import test from 'node:test';
import assert from 'node:assert/strict';
import worker, {
  APP_ID,
  aggregateStats,
  buildCounterKeys,
  collectStats,
  constantTimeEqual,
  validateVotePayload,
} from './index.js';

function createMemoryKv(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    store,
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      store.set(key, String(value));
    },
    async list({ prefix = '' } = {}) {
      const keys = [...store.keys()]
        .filter((k) => k.startsWith(prefix))
        .map((name) => ({ name }));
      return { keys, list_complete: true };
    },
  };
}

test('validateVotePayload accepts valid payload, normalizes legacy -web suffix, and rejects unknown/invalid fields', () => {
  assert.deepEqual(
    validateVotePayload({ rating: 'great', version: '0.1.0', browser: 'chrome' }),
    { ok: true, value: { rating: 'great', version: '0.1.0', browser: 'chrome' } },
  );
  assert.deepEqual(
    validateVotePayload({ rating: 'great', version: '0.1.0', browser: 'firefox-web' }),
    { ok: true, value: { rating: 'great', version: '0.1.0', browser: 'firefox' } },
  );
  assert.equal(validateVotePayload(null).ok, false);
  assert.equal(validateVotePayload({ rating: 'great', version: '0.1.0', browser: 'chrome', extra: 1 }).ok, false);
  assert.equal(validateVotePayload({ rating: 'nope', version: '0.1.0', browser: 'chrome' }).ok, false);
  assert.equal(validateVotePayload({ rating: 'great', version: 'bad', browser: 'chrome' }).ok, false);
  assert.equal(validateVotePayload({ rating: 'great', version: '0.1.0', browser: 'ie' }).ok, false);
});

test('constantTimeEqual compares strings accurately', () => {
  assert.equal(constantTimeEqual('secret', 'secret'), true);
  assert.equal(constantTimeEqual('secret', 'secrex'), false);
  assert.equal(constantTimeEqual('secret', 'short'), false);
});

test('POST /vote increments version and month counters and GET /stats returns aggregate counts', async () => {
  const kv = createMemoryKv();
  const env = { FEEDBACK_KV: kv, ADMIN_TOKEN: 'top-secret' };

  const preflight = await worker.fetch(new Request('https://example.dev/vote', { method: 'OPTIONS' }), env);
  assert.equal(preflight.status, 204);

  const voteReq = new Request('https://example.dev/vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rating: 'great', version: '0.1.0', browser: 'safari' }),
  });
  const voteRes = await worker.fetch(voteReq, env);
  assert.equal(voteRes.status, 200);

  const { versionKey, monthKey } = buildCounterKeys({
    rating: 'great',
    version: '0.1.0',
    browser: 'safari',
  });
  assert.equal(await kv.get(versionKey), '1');
  assert.equal(await kv.get(monthKey), '1');

  const unauthRes = await worker.fetch(new Request('https://example.dev/stats'), env);
  assert.equal(unauthRes.status, 401);

  const statsRes = await worker.fetch(
    new Request('https://example.dev/stats', {
      headers: { Authorization: 'Bearer top-secret' },
    }),
    env,
  );
  assert.equal(statsRes.status, 200);
  const stats = await statsRes.json();
  assert.equal(stats.app, APP_ID);
  assert.equal(stats.totals.great, 1);
  assert.equal(stats.totals.total, 1);
});

test('health, 404, and collectStats work as expected and merge legacy -web keys', async () => {
  const healthRes = await worker.fetch(new Request('https://example.dev/health'), {});
  assert.equal(healthRes.status, 200);

  const notFoundRes = await worker.fetch(new Request('https://example.dev/unknown'), {});
  assert.equal(notFoundRes.status, 404);

  const kv = createMemoryKv({
    [`v1:${APP_ID}:0.1.0:chrome:good`]: '3',
    [`v1:${APP_ID}:0.1.0:chrome-web:good`]: '2',
    [`v1:${APP_ID}:month:2026-12:good`]: '5',
  });
  const stats = await collectStats(kv);
  assert.equal(stats.totals.good, 5);
  assert.equal(stats.byVersion['0.1.0'].chrome.good, 5);
  assert.equal(aggregateStats([[`v1:${APP_ID}:0.1.0:chrome:bad`, '2']]).totals.bad, 2);
});
