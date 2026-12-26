# Brandt-Daroff Timer — Anonymous Feedback Worker

Minimal Cloudflare Worker storing strictly anonymous aggregate rating counters in Cloudflare KV.

## Endpoints

- `POST /vote` — Accepts `{ rating, version, browser }` (max 256 bytes, `application/json`) and increments aggregate version + monthly counters.
- `GET /health` — Health check (`{ ok: true }`).
- `GET /stats` — Protected by `Authorization: Bearer <ADMIN_TOKEN>`. Returns aggregate totals by version and UTC month.

## Setup & Deploy

```bash
cp wrangler.toml wrangler.local.toml
npx wrangler kv namespace create FEEDBACK_KV
# Paste the returned KV id into wrangler.local.toml
npx wrangler secret put ADMIN_TOKEN -c wrangler.local.toml
npm run deploy
```
