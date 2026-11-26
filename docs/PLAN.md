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

## Phase 2: Community + reporting on Nostr (redesigned 2026-11-26)

Goal: reports and interactions persist on a federated Nostr spine, not a Supabase DB.
Supabase is deferred. See `docs/superpowers/specs/2026-11-26-nostr-community-design.md`.

- [ ] Add `nostr-tools`; build `src/lib/nostr.ts` (keygen, event build, sign, relay pub/read).
- [ ] `src/lib/relayConfig.ts` + `public/data/council-relay-config.json` (curated relay set, tag convention).
- [ ] ReportPage: generate in-browser keypair, sign report event (NIP-33, LAD/category/severity tags), publish to relays, show nsec backup prompt.
- [ ] Anonymous option: throwaway key per report.
- [ ] Status events from the CouncilWatch verification pubkey (submitted/investigating/resolved/dismissed/escalated).
- [ ] Upvote as kind 7 reactions; follow council as a pubkey/tag follow.
- [ ] `scripts/build-report-counts.mjs` -> `public/data/report-counts.json` (hourly CI), MapPage reads it for the critical metric.
- [ ] CommunityPage reads the per-council feed from relays (read-without-account).
- [ ] Moderation hide-list `public/data/hidden-reports.json`; loud errors, no false zero.
- [ ] User polls as Nostr poll events (kind pinned at implementation), tagged by LAD.
- [ ] Community petitions as Nostr events (title, goal, target), tagged by LAD.
- [ ] Seed a few clearly-marked example reports from a seed key for launch.

## Phase 2b: Council composition, control & census (VPS)

Goal: populate the dashboard's "who runs this council" dimension. Source: Democracy Club
(CC BY 4.0) only. See `DATA_SOURCES.md`.

- [ ] Stand up the VPS stats store (Postgres) for composition/census/election data.
- [ ] Ingest Democracy Club candidates, results, and representatives; join to ONS ward/LAD codes.
- [ ] Ingest ONS ward boundaries (OGL v3.0) and Census (ONS/NRS) demographics.
- [ ] Compute party share and control with the Rallings and Thrasher method; document it.
- [ ] Serve as a small read API or exported static JSON for the dashboard.
- [ ] Cross-check control figures against PollCheck `/council-control-map` (reference only, do not republish).
- [ ] Keep any future CC BY-SA derived data in a separate licensed `data/` dir with a NOTICE file.

## Phase 2c: Facts & accountability layer (VPS)

Goal: publish sourced facts that trigger action, plus the tools to act. See
`docs/superpowers/specs/2026-11-26-facts-and-accountability-layer-design.md`.
Build order matters: the source pipeline is the foundation; the risky features come last.

- [ ] Source-citation pipeline: `source { url, publisher, dateAccessed }` on every fact/exposure item, inline rendering, no-source-no-publish gate.
- [ ] Sourced facts: composition, tax/spend, next-election dates, FOI responses/times.
- [ ] External resource directory: Liberty, Shelter, Citizens Advice, Law Centres Network, ICO, Open Rights Group, Big Brother Watch, mySociety, Parliament Petitions, Electoral Commission, LGSCO, NAO.
- [ ] External petition sourcing: change.org (API, check ToS) + UK Parliament Petitions, matched by council, link-only.
- [ ] Calendar: aggregate Bucket 2 actions + Bucket 1 official dates per council.
- [ ] Councillor attendance + roles (pilot 10-20 councils): scrape meeting systems (Modular/InBrief/One Click/PubGuard/DotDotGov) + leadership/committee pages, normalise to schema, show coverage honestly. Confirm Open Council Data UK URL/licence as a possible shortcut.
- [ ] Candidate reputation (LAST): public records only, source + date, allegation vs proven separated, right of reply, spent convictions excluded.
- [ ] Responsiveness score (LAST): attributable signals only (direct enquiries, meeting attendance, declarations), published methodology, inputs shown, right of reply, no-data = "insufficient data".

## Phase 2d: SEO & SSG foundation

Goal: make per-council pages discoverable. See
`docs/superpowers/specs/2026-11-26-seo-discoverability-design.md`.
This changes the build from a pure client SPA to SSG, so it should land before building out
many pages on top of client-only rendering.

- [ ] Add `vite-react-ssg` + `react-helmet-async`; make the app renderable without `window` at module load (lazy-load Leaflet behind a client-only boundary).
- [ ] Per-council prerender: facts + latest reports (build-time relay poll) baked into static HTML.
- [ ] Per-page meta: title, description, canonical, Open Graph, Twitter Card.
- [ ] JSON-LD: LocalGovernment/City, Event (calendar), Article (reports), BreadcrumbList.
- [ ] Generate `sitemap.xml` (all council pages + key pages) and `robots.txt`.
- [ ] Lazy-load the map/charts for Core Web Vitals; keep prerendered HTML light.
- [ ] Update the statichost build to run the SSG build and deploy the prerendered output.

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
- SEO and per-council static pages: promoted to Phase 2d (SSG foundation).

## Rules for working the plan

- Finish the current task before starting the next.
- New issues go here or in a dated updates file, not dropped.
- Do not add features or UI copy that were not asked for.
- Keep `STATUS.md` current when a phase completes.