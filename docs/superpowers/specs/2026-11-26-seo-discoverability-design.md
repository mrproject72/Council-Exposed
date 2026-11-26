# SEO & Discoverability (v1)

Date: 2026-11-26
Status: Approved design, pending implementation plan
Project: CouncilWatch UK (Council.exposed)

## Context

The current build is a pure client-rendered SPA: a single `index.html` serves every route,
there are no per-council titles or meta descriptions, and the Nostr report feed is rendered
at runtime so crawlers see an empty shell. Google executes JS but slowly and unreliably, and
social and Bing scrapers largely do not. For a site whose value is per-council facts and
reports, this means near-zero organic discoverability.

## Approach: SSG prerendering, not an SSR server

At build time the pipeline already ingests council facts and can poll the relays for the
latest reports. We prerender one static HTML page per council with that content baked in, so
crawlers get real, unique, indexable pages from static files.

What is prerendered per council page:
- Council facts: composition and control, council tax (Band D and YoY), spend summary, next
  election date, census demographics.
- The latest reports for that council (from the build-time relay poll).
- Unique `<title>`, `<meta name="description">`, canonical URL.
- Open Graph and Twitter Card meta for link previews.
- JSON-LD structured data.

What stays a client-side enhancement (hydrates after load, not in the prerendered HTML):
- The interactive Leaflet map (Leaflet requires a real DOM, so it is excluded from prerender).
- The live Nostr feed refresh and report submission.

## Structured data (JSON-LD)

- `LocalGovernment` / `City` for each council, with name, LAD code, and area.
- `Event` for calendar items (protests, meetings, the next election).
- `Article`-style nodes for reports so they are individually discoverable.
- `BreadcrumbList` for navigation.

## Site files

- `public/robots.txt`: permissive (allow all), points at the sitemap. Static baseline created
  2026-11-26.
- `public/sitemap.xml`: static baseline covers the top-level routes now; the SSG build
  regenerates it at build time to add every `/council/{LAD}` page with its `lastmod`.
- Canonical base URL is a single build-time config value (currently
  `https://councilwatch.statichost.page`); update it in one place when a custom domain is set
  so the sitemap and all canonical tags stay consistent.

## Performance (Core Web Vitals)

- The prerendered HTML is facts and text only; the heavy Leaflet map and chart JS are lazy-loaded
  after hydration. This keeps the crawlable page light and improves LCP/INP.

## Tooling

- `vite-react-ssg` for per-route static generation with react-router.
- `react-helmet-async` for per-page meta and JSON-LD injection.
- The build becomes: ingest facts + poll relays -> prerender all council pages -> deploy static.

## Why not SSR

An SSR render server in the request path contradicts the static, leave-the-burden-outside
architecture and re-adds a server-side surface we deliberately removed. SSG delivers full
crawlability from static files on statichost, with report freshness tied to the build cadence,
which is acceptable for SEO.

## Risks

- Prerender time grows with the council count; the build must parallelise and stay within CI limits.
- Report freshness in the prerendered HTML equals the build cadence (the live client feed is
  fresher). This is acceptable; the prerender is for discovery, the live feed is for currency.
- `vite-react-ssg` requires the app to be renderable without `window`/`document` at module load;
  Leaflet and other DOM-only code must be lazy-loaded behind a client-only boundary.

## v1 scope

In: SSG prerender of all council pages with facts + latest reports + meta + JSON-LD, sitemap.xml,
robots.txt, lazy-loaded map, per-page canonical/OG/Twitter.
Out (later): SSR, i18n/localised pages, per-ward pages, search-engine push/index APIs.
