# PLAN

Next steps for CouncilWatch UK. Ordered by dependency. Each phase should leave the repo
in a state where `npm run typecheck` and `npm run build` pass.

## Phase 0: Make it build and run (DONE 2026-11-26)

Goal: a clean, runnable skeleton on mock data.

- [x] Add `src/pages/CommunityPage.tsx` (list reports + actions, filter by council/type).
- [x] Add `src/pages/DataSourcesPage.tsx` (render `dataSources` from `dataSources.ts`).
- [x] Fix `index.html`: entry at `/src/main.tsx`, `lang="en-GB"`, title CouncilWatch UK.
- [x] `npm install`, then `npm run typecheck` and `npm run build` green.
- [x] `npm run dev` and exercise every route (all serve 200).
- [x] Write `docs/2026-11-26-updates.md` and `-handover.md`.

## Phase 1: Data layer + real council data (IN PROGRESS)

Goal: replace mock councils with a real, sourced dataset behind a service module.

- [x] Create `src/services/` with typed clients (`http.ts`, `ons.ts`, `datagov.ts`).
- [x] Verify reliable key-free sources (`scripts/verify-sources.mjs`).
- [ ] Ingest council boundaries (ONS GeoJSON) for the map at council level.
- [ ] Ingest council tax (Band D + YoY %) from GOV.UK live tables.
- [ ] Ingest budget/spend from data.gov.uk + CivAccount.
- [ ] Ingest MP/constituency from TheyWorkForYou + ONS (needs API key).
- [ ] Cache raw responses; surface fetch errors, never substitute values.
- [ ] Add a refresh strategy (see `DATA_SOURCES.md` refresh table).

## Phase 2: Backend + persistence

Goal: reports and actions persist and can be moderated.

- [ ] Wire Supabase (client already a dependency): tables for reports, actions, comments,
      upvotes, moderation status.
- [ ] Replace the ReportPage client-only submit with a real insert.
- [ ] Add anonymous submission handling and an email-for-updates field.
- [ ] Add moderation states (`submitted`, `investigating`, `resolved`, `dismissed`,
      `escalated`) and a basic review path.
- [ ] Row-level security so users can read published data and only write their own.

## Phase 3: Map + dashboard depth

Goal: the map and council page use real data and real boundaries.

- [ ] Render real council polygons (not just circle markers) with severity fill.
- [ ] Zoom-to-council and zoom-to-constituency.
- [ ] Council dashboard charts driven by ingested spend categories.
- [ ] "Rising council tax" indicator computed from real YoY figures.

## Phase 4: Community + data sources pages

Goal: the two missing pages are real, not stubs.

- [ ] CommunityPage: browse/filter reports and actions, upvote, comment counts.
- [ ] DataSourcesPage: catalogue from `dataSources.ts` with links and refresh cadence.
- [ ] Cross-link council dashboard to filtered community view.

## Phase 5: Quality + ship

Goal: safe to deploy.

- [ ] Add Playwright (TS) smoke tests for each route.
- [ ] Add lint (ESLint) + wire typecheck/build/tests into a CI check.
- [ ] Env vars for Supabase keys; never commit secrets.
- [ ] Production build + hosting decision.
- [ ] Accessibility and mobile pass on every screen.

## Backlog (not scheduled)

- File uploads for evidence (UI says "coming soon").
- Email notifications on report status change.
- Council right-of-reply flow.
- Data freshness / staleness indicators per council.
- SEO and per-council static pages.

## Rules for working the plan

- Finish the current task before starting the next.
- New issues go here or in a dated updates file, not dropped.
- Do not add features or UI copy that were not asked for.
- Keep `STATUS.md` current when a phase completes.