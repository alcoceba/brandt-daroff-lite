# Privacy Policy — Brandt-Daroff Timer

_Last updated: 2026-12-26_

**Brandt-Daroff Timer** (`brandt-daroff-lite`) is a lightweight, offline-first interval timer built with a privacy-first design.

## 1. Not a Medical App
- This application is **not** a medical app or medical device.
- It does not offer medical advice, diagnosis, monitoring, or treatment, and does not collect or store any health data, treatment days, streaks, or session history.

## 2. Local Preferences (`localStorage`)
- Only your language, configured timer durations, audio/vibration preferences, and local feedback prompt state are saved locally in your browser (`localStorage` key `brandt-daroff-lite-store`).
- No accounts, sign-in, or personal profiles exist.

## 3. Cookie-Free Visit Statistics (GoatCounter)
- We use [GoatCounter](https://www.goatcounter.com/) (`brand-daroff.goatcounter.com`) for anonymous, aggregate page-view counts.
- GoatCounter does **not** use cookies, does not track you across sites, and does not collect personally identifiable information.

## 4. Optional Anonymous Feedback
- If you explicitly submit a rating (*Great*, *Good*, *Okay*, or *Poor*) via the Feedback dialog, a single anonymous `POST` request is sent containing **only**:
  - `rating`: `"great" | "good" | "okay" | "bad"`
  - `version`: application version (e.g. `"0.1.0"`)
  - `browser`: browser family (`"chrome-web" | "firefox-web" | "safari-web" | "edge-web" | "other-web"`)
- **No free-text input, IP address, `User-Agent`, `Referer`, cookies, user IDs, or per-vote timestamps are read, logged, or stored.** Only aggregate integer counters are incremented.
- The Worker source code is open source in [`packages/feedback-worker/`](packages/feedback-worker/).

## 5. Open Source & Contact
- Source code and issue tracker: [github.com/alcoceba/brandt-daroff-lite](https://github.com/alcoceba/brandt-daroff-lite)
