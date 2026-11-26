# ARCHITECTURE

How CouncilWatch UK is put together. Current as of 2026-11-26 (scaffold stage).

## Build and runtime

- Vite 6 (`vite.config.js`): React plugin + Tailwind v4 plugin.
- Dev server: `http://localhost:3000` (host `0.0.0.0`, strict port).
- Entry: `index.html` -> `src/main.tsx` -> `App`.
- TypeScript strict, `noEmit`, bundler resolution, `allowImportingTsExtensions`.

## Routing

`src/App.tsx` uses `react-router-dom` `BrowserRouter`. Routes:

| Path | Page | Notes |
|------|------|-------|
| `/` | HomePage | hero, stats, features, critical reports, data CTA |
| `/map` | MapPage | Leaflet map + sidebar; calls `onSelectCouncil` |
| `/council/:id` | CouncilPage | per-council dashboard |
| `/report` | ReportPage | report form (client-only for now) |
| `/community` | CommunityPage | MISSING (build blocker) |
| `/data-sources` | DataSourcesPage | MISSING (build blocker) |

`App` holds `selectedCouncilId` state, passed to `MapPage`.

## Component map

```
App
├── Navbar                     (src/components/Navbar.tsx)
└── Routes
    ├── HomePage               (src/pages/HomePage.tsx)
    ├── MapPage                (src/pages/MapPage.tsx)
    │   └── MapContainer / TileLayer / CircleMarker / Popup / Tooltip
    ├── CouncilPage            (src/pages/CouncilPage.tsx)
    │   └── PieChart + BarChart (recharts)
    ├── ReportPage             (src/pages/ReportPage.tsx)
    ├── CommunityPage          MISSING
    └── DataSourcesPage        MISSING
```

## Data model (mock, in src/data)

- `Council` (`councils.ts`): id, name, type, region, mp, mpParty, constituency,
  population, `councilTax { bandD, previousYear, percentageChange }`,
  `budget { total, categories[] }`, `issues { total, critical, major, moderate, minor }`,
  coordinates, boundaryCenter.
- `Report` / `CommunityAction` (`community.ts`): report categories, severities, statuses,
  action types, plus `sampleReports` and `sampleActions`.
- `DataSource` (`dataSources.ts`): catalogue of FOI/open-data sources + integration plan.

Severity is derived, not stored: `getSeverityColor` / `getSeverityLabel` bucket the ratio
`critical / total` into Critical / Major / Moderate / Low Risk.

## State

- Local component state only (`useState`). No store, no context, no query library yet.
- `selectedCouncilId` in `App`; map selection also mirrored in `MapPage` local state.

## Styling

- Tailwind v4 via `@tailwindcss/vite`.
- `glass-card` utility defined in `src/index.css`, used across pages.
- Dark theme base (`#0f172a` background, slate text), emerald/cyan accents.

## Backend / persistence

None yet. Supabase is a declared dependency but unused. Reports submit to local state only
and reset on reload. See `PLAN.md` Phase 2.

## Known structural issues

- `index.html` entry path is `/src/main.jsx` (should be `main.tsx`).
- `CommunityPage` and `DataSourcesPage` imported but absent.
- `index.html` metadata is placeholder (`lang="zh-CN"`, title `coder-app-name`).