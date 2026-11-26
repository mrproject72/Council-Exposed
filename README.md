# CouncilWatch UK

A public accountability platform for UK local councils. Residents report council
misconduct, see how their council spends money and raises council tax, and organize
community action (protests, legal challenges, petitions, FOI campaigns) on an interactive
map of the United Kingdom.

> **Status: early scaffold.** The UI skeleton runs on mock data. The build is currently
> broken (two missing pages, wrong entry path). There is no backend, no persistence, and no
> live data yet. See `docs/STATUS.md` for the honest current state and `docs/PLAN.md` for
> next steps.

## The problem

Councils make decisions that affect millions of people, but the information needed to hold
them accountable is scattered across FOI platforms, open-data portals, and PDFs. Council
misconduct is hard to surface, harder to evidence, and almost impossible to organize around.

CouncilWatch UK brings that scattered data into one place, lets residents report what is
happening locally, and gives communities the tools to act together.

## What the site does

- **Interactive UK map**, zoomable to council level. Each council is colored green to red
  by issue severity (minor, moderate, major, critical).
- **Per-council dashboard**: constituency, representative MP and party, council tax
  (Band D and the year-on-year percentage rise), total spend, and a breakdown of where the
  money goes (chart).
- **Issue reporting**: category, severity, description, evidence, and an anonymous option.
- **Community actions**: protests, legal actions, petitions, meetings, campaigns, and FOI
  requests, organized per council.
- **Open-data sourcing**: all figures come from UK FOI and open-data platforms and are kept
  updated on a defined refresh schedule.

## Who it is for

- Residents who want to report or understand what their council is doing.
- Local campaigners and community groups organizing action.
- Journalists, researchers, and FOI requesters who need structured council data.

## Severity model

Severity is derived from the ratio of critical issues to total issues for a council, not
stored by hand:

| Ratio (critical / total) | Label | Map color |
|--------------------------|-------|-----------|
| > 0.15 | Critical | Red |
| > 0.10 | Major Concern | Orange |
| > 0.06 | Moderate | Amber |
| otherwise | Low Risk | Green |

## Data sources

Figures are pulled from UK freedom-of-information and open-data sources. The full catalogue
with endpoints, coverage, and licences lives in `docs/DATA_SOURCES.md` and
`src/data/dataSources.ts`.

| Source | Provides |
|--------|----------|
| WhatDoTheyKnow (mySociety) | FOI requests and responses |
| data.gov.uk (CKAN) | Council spending over £500, financial returns |
| CivAccount | Budget breakdowns, service spend, council tax |
| TheyWorkForYou (mySociety) | MP profiles, votes, constituency data |
| ONS Open Geography Portal | Council, constituency, and ward boundaries |
| GOV.UK Council Tax Live Tables | Band rates and year-on-year changes |
| mySociety Datasets / MapIt | FOI stats, postcode-to-council lookup |
| LG Inform (LGA) | Service performance and financial benchmarks |
| NAO / Local Audit | Audit reports and qualified accounts |
| UK Parliament Petitions | Public petitions and outcomes |

Refresh cadence: daily (FOI requests, petitions), weekly (spending), monthly (LG Inform),
quarterly (FOI stats), annually (council tax, budgets, boundaries).

## Tech stack

| Layer | Technology |
|-------|------------|
| Build | Vite 6 |
| Framework | React 18 + TypeScript (strict) |
| Styling | TailwindCSS v4 |
| Map | Leaflet + react-leaflet (CartoDB dark tiles) |
| Charts | Recharts |
| Icons | lucide-react |
| Animation | framer-motion (declared) |
| Drag and drop | @dnd-kit (declared) |
| Backend / DB | Supabase (declared, not yet wired) |
| Tests | none yet (Playwright planned) |

## Project layout

```
index.html                 # Vite entry
src/
  main.tsx                 # React root
  App.tsx                  # Router + routes
  index.css                # Tailwind + glass-card utility
  components/Navbar.tsx    # top navigation
  pages/
    HomePage.tsx           # hero, stats, features, critical reports
    MapPage.tsx            # Leaflet map, sidebar, filters, popups
    CouncilPage.tsx        # per-council dashboard and charts
    ReportPage.tsx         # report form (client-only for now)
    CommunityPage.tsx      # MISSING (planned)
    DataSourcesPage.tsx    # MISSING (planned)
  data/
    councils.ts            # Council type + sample councils + severity helpers
    community.ts           # Report/CommunityAction types + sample data
    dataSources.ts         # FOI/open-data catalogue + integration plan
docs/                      # status, plan, architecture, data sources, sessions
```

Routes: `/`, `/map`, `/council/:id`, `/report`, `/community`, `/data-sources`.

## Getting started

```bash
npm install        # install dependencies
npm run dev        # dev server on http://localhost:3000
npm run build      # production build to dist/
npm run typecheck  # tsc --noEmit
```

The build does not pass yet. Phase 0 in `docs/PLAN.md` lists the fixes required first
(add the two missing pages, correct the `index.html` entry path and metadata).

## Documentation

- `AGENTS.md` - working rules and reference for contributors and agents.
- `docs/STATUS.md` - current state, blockers, what is not started.
- `docs/PLAN.md` - phased roadmap and backlog.
- `docs/ARCHITECTURE.md` - routes, components, data model, state.
- `docs/DATA_SOURCES.md` - data catalogue and refresh plan.
- `docs/{date}-updates.md` and `docs/{date}-handover.md` - session records.

## Working principles

- No silent fallbacks: if data fails to load, surface the error, never substitute a value.
- Simplify: shortest path, reuse existing helpers, no unrequested features or UI copy.
- No invented specs: "would be nice" is not a requirement.
- No em dashes in docs, code, or UI.
- Never commit secrets; Supabase and API keys live in env vars.
- Do not report a UI change as done because it compiles: render it and exercise it.

## Licence

Not yet specified.