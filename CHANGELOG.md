# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versioning: [SemVer](https://semver.org/).

## [1.2.1] - 2026-12-01

### Added
- README screenshot.
- Deploy guides: node server section (`npm start`, `BASIC_AUTH`), caching and password tips.

### Fixed
- Renamed `ecosystem.config.js` to `.cjs` so pm2 can load it (package is `"type": "module"`).

## [1.2.0] - 2026-12-01

### Added
- Optional `BASIC_AUTH=user:pass` env for `server.js` (real access control).
- Vite dev plugin serving `/config.json` (same path as production).
- MIT license, changelog, expanded README.

### Changed
- Config is fetched from `/config.json` in dev and prod (was `/src/config.json`, broken outside Vite dev).
- Config load failure now fails closed (locked screen + Retry). A 404 still falls back to defaults.
- Cache headers: only hashed `/assets/*` are cached for 1 year; `index.html` and `config.json` always revalidate.
- Websocket manager stores parsed subscriptions (no per-message `JSON.parse`) and counts duplicate callbacks correctly.
- Live candles are buffered until REST history loads, then merged; out-of-order ticks are dropped.

### Fixed
- Price alerts no longer crash on browsers without the Notification API (iOS Safari).
- Alerts reject invalid prices and levels already crossed.

## [1.1.0]

- Mobile layout, chart right offset, MA overlays, configurable indicators.

## [1.0.0]

- Initial release: multi-chart dashboard, live prices, HIP-3 symbols, keyboard shortcuts, help modal, optional password.
