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

## Council composition, control & census (added 2026-11-26)

The dashboard dimension for "who runs this council": control, councillors, last election
result, and demographics. This is build-time ingested, non-user data. It does NOT live on
Nostr (that is user content). It joins to the ONS ward/LAD codes we already use and is
stored on the VPS (Postgres), served as a small read API or exported static JSON.

| Source | What it gives | Licence | Use |
|--------|---------------|---------|-----|
| Democracy Club (EveryElection, Candidates Wiki, Representatives, API/CSV) | Candidates, results, ~19k elected reps incl. councillors | CC BY 4.0 | Workhorse for candidates, results, reps |
| ONS ward boundaries | Ward + LAD geometry | OGL v3.0 (contains OS Crown copyright) | Geo backbone / join key |
| Census (ONS + National Records of Scotland) | Demographics | OGL / standard | Demographics panel |
| Rallings and Thrasher method | Multi-member ward party-share computation | Method (not data) | Adopt and document as our method |
| PollCheck (`/council-control-map`) | Council control | (c) all rights reserved, no open licence, no API | Cross-check / reference ONLY, not redistributable |

Verified 2026-11-26: Democracy Club confirmed as the open workhorse. The user-cited
"Open Council Data" at opencouncildata.org is the Australian open-data toolkit (2016), not
UK councillors, so it is not used. DCLEAPIL / Leman (2025) vote counts could not be verified
and are not used. We standardize on Democracy Club only.

### Rallings and Thrasher method (our computation)

In wards electing more than one councillor, a party's share counts only its leading candidate.
Independents count individually. The lead is the gap between the top two parties' shares. This
is the standard convention used for UK local-election control and is applied in the ingest
pipeline to derive per-ward and per-council control figures.

### Licensing rule for the public repo

CC BY-SA 4.0 content is share-alike: anything derived from it must itself be CC BY-SA 4.0
with attribution, and cannot be relicensed under the code licence. Such data goes in a separate
`data/` directory with its own `LICENSE` (CC BY-SA 4.0) and a `NOTICE` attribution file. OGL
v3.0 and CC BY 4.0 are permissive and may be mixed. Democracy Club (CC BY 4.0) is the chosen
source, so the share-alike complication does not currently apply, but the rule stands if a
CC BY-SA source is added later.

## Accountability-layer sources (added 2026-11-26)

For the facts and accountability layer (see
`docs/superpowers/specs/2026-11-26-facts-and-accountability-layer-design.md`). The governing
rule: **every exposure must be justified by a source** (URL, publisher, date accessed). No
source, no publish. We link and may quote a short attributed excerpt; never republish full
articles.

| Source | What it gives | Access | Use |
|--------|---------------|--------|-----|
| External news articles | Sourced exposure of misconduct | Link + short attributed excerpt | Justify each exposure item |
| UK Parliament Petitions | Official petitions referencing a council | Official data/API | External action, link-only |
| change.org | Community petitions by council | API (check ToS before automated access) | External action, link-only |
| Register of interests (Electoral Commission / council) | Councillor declared interests | Public record | Candidate reputation, responsiveness score |
| Council meeting minutes / attendance | Attendance and voting record | Council sites / Open Council Data UK | Responsiveness score (attributable only) |
| Published standards / audit findings, regulatory sanctions | Misconduct findings | Public record | Candidate reputation |

Candidate reputation and the responsiveness score are gated behind these public-record sources
plus a right-of-reply flow. Spent convictions are excluded (Rehabilitation of Offenders Act
1974). The responsiveness score uses only behaviour the councillor personally controls, never
council-wide FOI performance.

### Councillor attendance and roles sources

Attendance and public duties come from each council's meeting management system. There is no
single national structured dataset; coverage is uneven and ingestion is per-council.

| Vendor / source | What it gives | Access |
|-----------------|---------------|--------|
| Modular (Idox / Open Objects) | Agendas, minutes, committees, attendance | Public portal, some API |
| InBrief (Civica) | Committee and minutes portal | Public portal |
| One Click Council | Agendas, minutes | Public portal |
| PubGuard | Agendas, minutes | Public portal |
| DotDotGov | Meeting data with an API | API |
| Council leadership / committee pages | Cabinet, portfolios, committee membership, leader/mayor | Council website |
| Democracy Club Representatives | Councillor, ward, party (not portfolios) | API/CSV, CC BY 4.0 |

Strategy: pilot 10 to 20 councils with the most machine-readable sources first, prove the
normalisation pipeline, then expand. The Open Council Data UK aggregator could not be reached
from the build environment; confirm its URL and licence before relying on it as a shortcut.
Attendance must include apologies; absence is not dereliction; missing data shows "not available",
never a zero.