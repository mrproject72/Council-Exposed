# DATA_SOURCES

The FOI and open-data sources CouncilWatch UK uses to fill council profiles and keep them
updated. The machine-readable catalogue lives in `src/data/dataSources.ts`; this doc is the
human reference and the refresh plan.

## Sources

| Source | What it gives | Coverage | Update cadence | Licence |
|--------|---------------|----------|----------------|---------|
| WhatDoTheyKnow (mySociety) | FOI requests + responses, transparency signals | 400+ UK authorities | Real-time (user-submitted) | CC BY-SA |
| data.gov.uk (CKAN) | Council spend >£500, financial returns, procurement | 317 English LAs | Monthly / annual | OGL v3.0 |
| CivAccount | Budget breakdowns, service spend, council tax, per-household | 317 English councils | Annual (budget cycle) | CivAccount v1.1 / OGL |
| TheyWorkForYou (mySociety) | MP profiles, votes, speeches, attendance, constituency | 650 constituencies | Daily | UK Open Parliament Licence |
| ONS Open Geography Portal | LAD / constituency / ward boundaries (GeoJSON) | All UK admin areas | Annual | OGL / OS Crown copyright |
| GOV.UK Council Tax Live Tables | Band rates, collections, YoY change, precepts | English LAs | Annual (Mar/Apr) | OGL v3.0 |
| mySociety Datasets / MapIt | FOI stats, postcode-to-council lookup | All UK LAs | Quarterly / real-time | Various |
| LG Inform (LGA) | Service performance, financial benchmarks | English LAs | Quarterly | OGL v3.0 |
| NAO / Local Audit | Audit reports, s.24 notices, qualified accounts | English LAs | Ongoing | OGL v3.0 |
| UK Parliament Petitions | Public petitions, signatures, outcomes | UK-wide | Real-time | Open Parliament Licence |

## Refresh plan

| Cadence | Sources |
|---------|---------|
| Daily | WhatDoTheyKnow new requests, Parliament petitions |
| Weekly | Council spending transactions (data.gov.uk) |
| Monthly | LG Inform metrics, MapIt boundary checks |
| Quarterly | FOI statistics compilation |
| Annually | Council tax rates, budget data, boundary updates |

## Pipeline (target)

1. Boundaries -> ONS GeoJSON.
2. Council financials -> data.gov.uk + CivAccount.
3. Council tax -> GOV.UK live tables.
4. MP / constituency -> TheyWorkForYou + ONS.
5. FOI data -> WhatDoTheyKnow.
6. Performance -> LG Inform.
7. Audit findings -> NAO.

## Data quality rules

- Cross-reference spending against audit reports.
- Validate council tax against GOV.UK official statistics.
- Track FOI response times as a freshness signal.
- Flag discrepancies between reported and actual spending.
- No silent fallbacks: a failed fetch surfaces an error, it does not invent a value.

## Reliability (verified 2026-11-26)

Checked with `node scripts/verify-sources.mjs` (run it any time to re-check).

| Source | Status | Notes |
|--------|--------|-------|
| data.gov.uk (CKAN) | reliable, no key | `package_search` returns 200 + JSON |
| ONS Open Geography (LAD) | reliable, no key | FeatureServer GeoJSON query returns 200 |
| GOV.UK council tax live tables | reliable, no key | 200 (HTML; needs parsing) |
| CivAccount | reliable, no key | 200 (developers API may need a key) |
| WhatDoTheyKnow | key / WAF | automated requests blocked (403/418); API v2 needs a key |
| TheyWorkForYou | key required | v1 API returns 503 without a key |
| mySociety MapIt | key required | unauthenticated calls rate-limited (503) |

Reliable, key-free sources to build on first: **ONS boundaries** and **data.gov.uk
spending**. The FOI/MP/postcode sources need API keys before they can be wired.

## Status

Catalogue and plan defined. Service layer started: `src/services/ons.ts` (boundaries) and
`src/services/datagov.ts` (dataset search), both with error surfacing and no fallback. Live
UI integration is next (see `PLAN.md` Phase 1).