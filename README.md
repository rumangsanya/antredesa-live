# AntreDesa Live

Real-time village service queue: residents take a number from their phone and watch the board move live; the officer desk calls the next number and every screen updates instantly.

**Live:** https://incredible-mosquito-95.convex.site

![AntreDesa Live](screenshot.png)

## Why

Village offices in Indonesia still run paper queues: residents travel early, wait in a crowd, and never know when their turn comes. AntreDesa Live puts the queue board on every phone — take a number for KTP, family card, land letter, or social aid, see how many people are ahead, and arrive when your number is close.

## Stack

- **Convex** — real-time backend: `tickets` table, reactive `list` query, `takeNumber` / `callNext` / `resetDay` mutations. The frontend is hosted on Convex itself via `@convex-dev/static-hosting`, so the whole app lives at one `.convex.site` URL.
- **Sentry** (`@sentry/react`) — error monitoring: `Sentry.ErrorBoundary`, browser tracing, and an officer-desk test-event button. Activates when `VITE_SENTRY_DSN` is set.
- React + Vite frontend.

## Run locally

```bash
npm install
npx convex dev        # backend + codegen
npm run dev           # frontend
```

## Deploy

```bash
npm run deploy        # builds, deploys Convex backend, uploads static files
```

Built solo for BUILD BREAK Week 1 (Convex + Sentry), December 2026, Ponorogo, Indonesia. See `hackathon.md` for the build log.
