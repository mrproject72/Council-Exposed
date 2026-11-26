# Nostr Community & Reporting Layer (v1)

Date: 2026-11-26
Status: Approved design, pending implementation plan
Project: CouncilWatch UK (Council.exposed)

## Context

CouncilWatch UK lets residents report council misconduct and organise community action.
The v1 community layer must store user-generated reports and interactions without making
us the custodian of user identity or content. The goal is to push the legal surface
(defamation, harassment, GDPR subject requests, takedowns) outside our static deployment.
The earlier plan assumed Supabase tables for reports, comments, and upvotes. This design
replaces that with a federated Nostr spine: we are a client of the network, not a host of
the data.

## Locked decisions

- Community spine: Nostr relays for v1. Matrix live chat deferred to v2.
- Posting identity: a keypair generated in the browser, stored in localStorage. A throwaway
  key is used for the anonymous option. We never transmit or store the key.
- Supabase: deferred. No account, no pause-after-inactivity risk, no user data on our side.
- Council composition, census, and election data: a separate sub-project, sourced from
  Democracy Club (CC BY 4.0), ONS boundaries (OGL v3.0), and Census (ONS/NRS), computed
  with the Rallings and Thrasher method, stored on the VPS. Tracked in `DATA_SOURCES.md`
  and `PLAN.md`. That is NOT part of this spec.

## Architecture

Static SPA plus Nostr relays. No backend service. The only server-side piece is a scheduled
script that precomputes the map metric, matching the existing `build-boundaries.mjs` pattern.

```mermaid
flowchart LR
  subgraph Browser [Static SPA]
    KEY[Generated keypair in localStorage]
    RP[ReportPage]
    CP[CommunityPage]
    MP[MapPage]
  end
  subgraph Nostr [Curated Nostr relay set]
    R1[Relays]
  end
  subgraph CI [Scheduled script]
    BC[build-report-counts.mjs]
  end
  KEY --> RP
  RP -->|signed report event| R1
  R1 -->|live feed by LAD tag| CP
  R1 --> BC
  BC -->|report-counts.json| MP
```

## Event model

- **Report**: an addressable Nostr event (NIP-33, kind 30000-range). The `d` tag is the
  report id (UUID). The `t` tags are `[ONS LAD code, category, severity]`. Content is
  title, description, and evidence link. Signed by the reporter's generated pubkey.
- **Status**: a signed event from the CouncilWatch verification pubkey, referencing the
  report by event id (`e` tag). Carries one of `submitted`, `investigating`, `resolved`,
  `dismissed`, `escalated`. The team holds the verification key operationally; the repo
  stores only the public key to verify against. A reporter cannot forge a status.
- **Upvote**: a standard Nostr reaction (kind 7, content `+`) referencing the report event id.
- **Follow council**: follow the council's community pubkey or tag.
- **Poll**: a Nostr poll event (exact kind pinned at implementation) authored by the user's
  key, tagged with the council LAD code. Options and results are read from relays.
- **Community petition**: a Nostr event (custom kind) with title, goal, and target, tagged
  with the council LAD code. Distinct from external Parliament or change.org petitions, which
  are surfaced as external links (see the facts and accountability spec).
- **Members**: emergent, the set of pubkeys that posted or followed a council. No membership
  roster is stored by us.

## Posting flow

1. ReportPage generates a keypair in the browser, or a throwaway key for the anonymous option.
2. The user fills the form; we build the report event with the LAD code, category, severity.
3. The event is signed locally with the generated key.
4. The signed event is published to a curated set of 3 to 5 relays.
5. The user is shown their `nsec` to back up. The key never leaves the browser except as the
   signature.

## Read flow

- **Map "critical issues" metric**: `scripts/build-report-counts.mjs` polls the relay set,
  groups report events by LAD and severity, and writes `public/data/report-counts.json`.
  Refreshed on a schedule (for example an hourly GitHub Action). The map reads this static
  file and colours polygons by severity.
- **Council report feed**: the client reads relays live, on demand, for that council's LAD
  tag. No precompute is needed for the per-council view.
- **Read-without-account**: the public can browse reports and the map with no key.

## Moderation

We never delete; the relays carry the content and any takedown requests. We keep a static
`public/data/hidden-reports.json` of event ids our UI will not render (spam, defamation,
off-topic). The team can also publish `dismissed` status events from the verification pubkey.
Upgrade path: a Nostr mute event (NIP-51) from the moderation pubkey for live multi-editor
moderation.

## Components to add

- `src/lib/nostr.ts`: key generation, event building, signing, relay publish and read (wraps `nostr-tools`).
- `src/lib/relayConfig.ts`: curated relay set and tag conventions (loads `council-relay-config.json`).
- `scripts/build-report-counts.mjs`: CI relay poll that writes `report-counts.json`.
- `public/data/council-relay-config.json`: relay set and tag convention.
- `public/data/report-counts.json`: generated map metric.
- `public/data/hidden-reports.json`: moderation hide-list.
- `src/pages/ReportPage.tsx`: replace the client-only submit with Nostr publish, key generation, and a backup prompt.
- `src/pages/CommunityPage.tsx`: read reports from relays per council.
- `src/pages/MapPage.tsx`: read `report-counts.json` for the critical metric.

## Error handling (no silent fallbacks)

- Relay publish failure: surface the error and let the user retry. Do not pretend the report was saved.
- Relay read failure for the feed: show an error state, not an empty list.
- Counts script failure: the build fails loudly. The map shows a staleness or error indicator
  if `report-counts.json` is missing or older than the refresh window, never a false zero.

## Licensing

- User report content is owned by the reporter; we only render it from relays.
- Any CC BY-SA 4.0 derived data (none in this layer; relevant to the council-data sub-project)
  must live in a separately licensed `data/` directory with a `NOTICE` attribution file.
- The code in this layer is under the repo's code licence.

## v1 scope

In: read feed and map count without an account; publish a report with a generated key;
anonymous throwaway option; upvote; follow a council; user polls; community petitions;
client-side hide.

Out (v2): Matrix live chat, DMs, full profiles, the verification workflow UI, SEO per-council
static pages, notifications, evidence file uploads.

## Risks

- Chicken-and-egg: relays are empty at launch, so the map is neutral until reports arrive.
  Mitigation: seed a few clearly-marked example reports from a seed key.
- Relay reliability: use a small curated relay set plus a cache; fail loudly, never show a false zero.
- Key backup is the adoption risk; the "save your key" step must be unmissable.
- Moderation is reputationally ours even though the relays carry the legal surface, so the
  hide-list flow is needed from day one.

## Open questions

- Final curated relay list: pick 3 to 5 reliable public relays.
- Seed data: which example reports to publish at launch.

## Out of scope (separate spec)

- Council composition, control, census, and election ingestion (Democracy Club plus ONS plus
  Census plus Rallings and Thrasher, on the VPS). Tracked in `DATA_SOURCES.md` and `PLAN.md`.
