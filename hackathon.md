# BUILD BREAK — build log

**App:** AntreDesa Live — real-time village service queue
**Live URL:** https://incredible-mosquito-95.convex.site
**Builder:** Endra Teguh Setyawan (solo), Ponorogo, Indonesia
**Partner:** Sentry · **Backend/hosting:** Convex

## Log

- **18 Dec 2026** — Registered for BUILD BREAK, picked Sentry as the partner (lightest SDK, real use: the queue board must never silently break in front of residents).
- **18 Dec 2026** — Scaffolded React + Vite + Convex. Schema: one `tickets` table (number, name, service, status) with a `by_status` index. Functions: reactive `list` query, `takeNumber`, `callNext` (marks current done, promotes next waiting), `resetDay`.
- **18 Dec 2026** — Wired Sentry: `Sentry.init` with browser tracing when `VITE_SENTRY_DSN` is present, `Sentry.ErrorBoundary` around the app, and a "Send Sentry test event" button on the officer desk.
- **18 Dec 2026** — Deployed backend + frontend to Convex (`@convex-dev/static-hosting`): one URL serves both. Verified live end-to-end: three tickets taken (#1 Bu Sari, #2 Pak Budi, #3 Mbak Rina), `callNext` promoted #1 to SERVING, and the public page rendered the board from the live deployment (screenshot in README).
- Design: black + lime, big NOW SERVING number readable across a waiting room, works on cheap Android phones.

## Next

- Claim the Convex project into a permanent team, set the production Sentry DSN, add a sound/voice call-out when a number is called, and per-service counters.
