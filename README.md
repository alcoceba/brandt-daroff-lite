# Brandt-Daroff Timer (`brandt-daroff-lite`)

A free, personal, non-profit, offline-first PWA interval timer for Brandt-Daroff-type exercises — live at **[brandtdaroff.app](https://brandtdaroff.app)**.

> **Disclaimer:** This is **not** a medical app or medical device. It is strictly a configurable interval timer and does not provide medical advice, make diagnoses, or store any history or health data.

## Features

- **5-step repeating cycle timer**: Sitting → Lying right → Short rest → Lying left → Long rest.
- **Configurable timings** (with defaults ready to use):
  - Cycles per session (`5`)
  - Position duration (`30s`)
  - Rest between positions (`30s`)
  - Rest between cycles (`2 min`)
- **In-memory pause recovery**: Going back mid-timer preserves the exact paused state in memory so you can **Continue** or **Restart**.
- **Audio & vibration cues** (configurable, can be muted) + Screen Wake Lock.
- **Installable offline PWA** with an in-app **Add to Home Screen** guide (Android & iOS).
- **15 languages**: English, Català, Castellano, Euskara, Galego, Français, Deutsch, Português, Italiano, Nederlands, Polski, 中文, 日本語, 한국어, हिन्दी.
- **Privacy-first**: Local preferences in `localStorage`, cookie-free visit counts (GoatCounter), and optional anonymous 4-level feedback backed by a minimal Cloudflare Worker (`packages/feedback-worker/`). See [PRIVACY.md](PRIVACY.md).

## Commands

```bash
npm install
npm run dev
npm run build
npm run lint
npm run typecheck
npm run test
npm run test:coverage
npm run test:worker
npm run test:e2e
npm run storybook
npm run build-storybook
npm run deploy
```

## License

Licensed under [CC BY-NC 4.0](LICENSE.md) (Attribution-NonCommercial 4.0 International).
