# AGENTS.md - Council.exposed (CouncilWatch UK)

## Required reading (in this order)

0. All documentation lives under `docs/`. Grep it to find what you need. Always update
   `docs/{date}-updates.md` and `docs/{date}-handover.md` at the end of a session.
   **This file is a static reference for onboarding, NOT a diary or status feed.**
1. `docs/STATUS.md` - current state of the project, what works, what is blocked.
2. `docs/PLAN.md` - the next-steps plan and phase breakdown. Read before starting work.
3. `docs/ARCHITECTURE.md` - how the app is put together (routes, data, state).
4. `docs/DATA_SOURCES.md` - the FOI / open-data sources we fill the site with, and how
   each is refreshed. Read before touching data ingestion.
5. `docs/{date}-updates.md` - latest implementation changes.
6. `docs/{date}-handover.md` - session handover for context.

## Project overview

CouncilWatch UK (repo `Council.exposed`) is a website where people report council
misconduct (mismanagement, corruption, abandoned projects, illegal actions, bad practice)
and organize community action (protests, legal actions, petitions, FOI campaigns).

Core experience:
- Interactive map of the UK, zoomable to council level, colored green to red by issue
  severity (minor to critical).
- Per-council dashboard: constituency, representative MP, council tax (Band D and the
  year-on-year percentage rise), total spend, and a breakdown of where the money goes.
- Reporting flow with category, severity, evidence, and anonymous option.
- Community actions per council.
- Data sourced from UK freedom-of-information and open-data platforms, kept updated.

## Tech stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Build | Vite 6 | `vite.config.js`, dev server on port 3000 |
| Framework | React 18 + TypeScript | `src/`, strict mode |
| Styling | TailwindCSS v4 | `@tailwindcss/vite`, `src/index.css` |
| Map | Leaflet + react-leaflet | CartoDB dark tiles |
| Charts | Recharts | pie + bar on the council page |
| Icons | lucide-react | |
| Animation | framer-motion | declared, not yet used |
| DnD | @dnd-kit | declared, not yet used |
| Backend/DB | Supabase (@supabase/supabase-js) | declared, not yet wired |
| Tests | none yet | Playwright planned |

## Commands

```bash
npm install        # install deps (node_modules is gitignored)
npm run dev        # Vite dev server on http://localhost:3000
npm run build      # production build to dist/
npm run typecheck  # tsc --noEmit
```

There is no lint or test script yet. Do not claim one exists.

## Architecture (summary)

```
index.html                 # Vite entry (NOTE: currently points at /src/main.jsx, see STATUS)
src/
  main.tsx                 # React root
  App.tsx                  # Router + routes + selectedCouncil state
  index.css                # Tailwind + glass-card utility
  components/Navbar.tsx    # top nav
  pages/
    HomePage.tsx           # hero, stats, features, critical reports, data CTA
    MapPage.tsx            # Leaflet map, sidebar list, filters, council popup
    CouncilPage.tsx        # per-council dashboard, recharts, official data links
    ReportPage.tsx         # report form (client-only, not persisted)
  data/
    councils.ts            # Council type + 20 sample councils + severity helpers
    community.ts           # Report/CommunityAction types + sample data
    dataSources.ts         # FOI/open-data source catalogue + integration plan
```

Routes (in `App.tsx`): `/`, `/map`, `/council/:id`, `/report`, `/community`,
`/data-sources`.

## Current status (read STATUS.md for detail)

- UI skeleton for Home, Map, Council, Report is in place, all on **mock data**.
- **Build is broken**: `App.tsx` imports `./pages/CommunityPage` and
  `./pages/DataSourcesPage`, which do not exist.
- **Entry mismatch**: `index.html` loads `/src/main.jsx` but the file is `src/main.tsx`.
- No backend, no persistence, no auth, no real data ingestion yet.

## Working rules

- **No silent fallbacks.** If data fails to load, surface the error, do not substitute a
  plausible value or hide the failure.
- **Simplify.** Prefer the shortest path using what already exists (helpers, primitives).
  Do not add features, copy, or UI text that were not asked for.
- **Do not invent specs.** "Would be nice" is not a requirement. Ask one question if a
  request can be read two ways before writing code.
- **No em dashes** anywhere (docs, code comments, UI). Use a comma or colon instead.
- **Public repo: never commit secrets.** This repository is public. No API keys, tokens,
  or credentials go in tracked files or git history, ever. Supabase keys, the statichost
  token, and any other secrets live only in a local `.env` (gitignored) or deploy-time env
  vars. `.env.example` is the only tracked template and must contain no real values.
  Rotate any key that has been shared in plaintext.
- **Finish the task, then continue the backlog.** New issues go to `docs/PLAN.md` (or a
  dated updates file), not silently dropped.
- **Clean up after yourself.** No leftover temp files or scripts.
- **Do not report a UI change as done because it compiles.** Render it and exercise it.
- Any access outside the project directory is out of scope.

## Definition of done

- `npm run typecheck` and `npm run build` pass.
- The changed screen is rendered and exercised, not just compiled.
- `docs/{date}-updates.md` and `docs/{date}-handover.md` are updated.