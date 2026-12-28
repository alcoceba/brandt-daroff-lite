# AGENTS.md — Brandt-Daroff Timer (`brandt-daroff-lite`)

A lightweight, frontend-only PWA interval timer for Brandt-Daroff-type exercises.

## Scope & principles

- **Not a medical app.** Do not add medical claims, BPPV/VPPB diagnosis guidance, or clinical advice. Only display a clear notice that this is not a medical app and is strictly an interval timer.
- **Timer only (no tracking).** No treatment days, calendars, streaks, history, or session tracking.
- **Defaults with easy editing.** Default intervals (`5` cycles, `30s` position, `30s` short rest, `120s` long rest) are pre-filled and editable from Home or Settings.
- **Offline-first & privacy-first.** No accounts, no personal data. Local preferences (language, theme, timer config, audio/vibration, local feedback prompt state) are stored in `localStorage` (`brandt-daroff-lite-store`). Cookie-free visit counts via GoatCounter (`brand-daroff`) and optional anonymous rating votes via `packages/feedback-worker/`.
- **Mobile-first.** Large tap targets (≥56px), high contrast, clear typography.

## Stack

- React 19 + Vite 8 + TypeScript 6 + Tailwind CSS v4 (`@tailwindcss/vite`)
- `vite-plugin-pwa` v2 (offline + installable)
- `zustand` v5 + `localStorage`
- `react-i18next` v18 + `i18next` v27 (15 languages: `en`, `ca`, `es`, `eu`, `gl`, `fr`, `de`, `pt`, `it`, `nl`, `pl`, `zh`, `ja`, `ko`, `hi`)
- Web Audio API + `navigator.vibrate`
- ESLint 10 (flat config) + Vitest 5 + Playwright E2E + Storybook 11

## Commands

- `npm run dev` — local dev server
- `npm run build` — typecheck + production build to `dist/`
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`
- `npm run test` — run Vitest suite once
- `npm run test:coverage` — run Vitest suite with v8 coverage
- `npm run test:worker` — run Cloudflare feedback worker tests
- `npm run test:e2e` — run Playwright E2E tests
- `npm run storybook` — launch Storybook 11 dev server
- `npm run build-storybook` — build static Storybook
- `npm run deploy` — build and deploy to GitHub Pages (`gh-pages`)

## Conventions

- Code, comments, and commit messages in English.
- No comments unless requested.
- i18n every user-facing string in all 15 languages (`src/i18n/resources.ts` and `src/i18n/locales/`).
- Never commit changes unless explicitly asked.
