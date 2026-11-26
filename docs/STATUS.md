# STATUS

Last updated: 2026-11-26

## One line

Phase 0 done: it builds and runs on mock data. Reliable data sources verified. Next: wire
real data (ONS boundaries, data.gov.uk spending) into the UI. No backend or persistence yet.

## What exists

- Vite + React 18 + TypeScript + Tailwind v4 project, strict TS.
- Pages implemented: Home, Map, Council dashboard, Report form, Community, Data Sources.
- `Navbar` with responsive nav (desktop links, mobile select).
- Mock data: 20 UK councils (`src/data/councils.ts`), 12 reports + 6 actions
  (`src/data/community.ts`), 10 FOI/open-data sources (`src/data/dataSources.ts`).
- Leaflet map with council markers, severity coloring, popups, filters, search.
- Recharts pie + bar for budget breakdown on the council page.
- Severity helpers: `getSeverityColor`, `getSeverityLabel` (ratio of critical to total).
- Service layer: `src/services/http.ts` (fetch + error surfacing), `ons.ts` (boundaries),
  `datagov.ts` (dataset search). `scripts/verify-sources.mjs` verifies source reachability.

## Verified this session

- `npm install`, `npm run typecheck`, `npm run build` all pass.
- Dev server serves `/`, `/map`, `/council/:id`, `/report`, `/community`, `/data-sources`.
- Reliable key-free sources: ONS boundaries, data.gov.uk CKAN, GOV.UK, CivAccount.
- Key-gated: WhatDoTheyKnow, TheyWorkForYou, MapIt.

## Blockers

None for the build. Data integration is the open work.

## Not started

- Backend / database (Supabase is a declared dependency but unused).
- Auth, moderation, persistence for reports and actions.
- Live data wired into the UI (services exist but are not yet called by pages).
- Tests (none), lint (none), CI (none).
- Production deployment.

## Data honesty

Most on-screen numbers are still sample data hard-coded in `src/data/`. The service layer
can fetch real data but is not wired in yet. Do not present mock figures as real.