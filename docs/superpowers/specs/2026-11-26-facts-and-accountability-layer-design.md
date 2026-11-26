# Facts & Accountability Layer (v1)

Date: 2026-11-26
Status: Approved design, pending implementation plan
Project: CouncilWatch UK (Council.exposed)
Companion spec: `2026-11-26-nostr-community-design.md`

## Core principle: facts, not opinions

CouncilWatch UK is an exposure site. The line that keeps it defensible:

- **We publish sourced facts.** Neutral, verifiable, and our editorial responsibility.
- **Users publish reactions and organising.** On the Nostr spine, not our liability (we are a
  client of the network, not a host).
- **We link to external resources and actions.** The linked party owns that content.

The facts exist to trigger the user's reaction and give them tools to act. The reaction is
the user's; the fact is ours.

## The source-justification rule (hard gate)

Any exposure on the site must be justified by a source. Every fact or reputation item carries:

- `source.url` (the citation)
- `source.publisher`
- `source.dateAccessed`

The source is shown inline in the UI. **No source, no publish.** We link and may quote a short
attributed excerpt for reporting current events; we never republish full articles (copyright).
This converts "we allege" into "we cite" and is the single most important safeguard on the
site. It applies to every Bucket 1 fact and to the candidate reputation and responsiveness
score in particular.

## The three buckets

| Bucket | What | Responsibility |
|--------|------|----------------|
| 1. Facts we publish | Sourced, neutral, verifiable | Ours. Accuracy and sourcing are our editorial duty. |
| 2. User reactions & organising | Reports, comments, polls, petitions, actions | Nostr. Not our liability; we curate our view only. |
| 3. External resources & actions | Rights/legal/privacy orgs, external petitions | The linked party owns it. We link, we do not endorse. |

## Bucket 1: facts we publish (sourced)

- Council control and composition (Democracy Club, CC BY 4.0).
- Council tax and spend (GOV.UK, data.gov.uk, CivAccount).
- Election results and **next election dates** (Democracy Club / Electoral Commission) = the
  next-election reminders.
- FOI responses, non-responses, and response times.
- Incumbent/councillor public record (see candidate reputation below).

Each item is stored with its source citation and rendered with the source visible.

## Bucket 2: user reactions and organising (Nostr)

Reports, comments, polls, community petitions, and community actions (protests, meetings,
strikes). Mechanics are in the companion Nostr spec. Not our liability.

## Bucket 3: external resource directory and external petitions

A curated, low-risk directory of where to get help or take official action. We link only.

- Rights: Liberty, Rights Info.
- Housing: Shelter, Citizens Advice.
- Legal support: Law Centres Network.
- Privacy and data: Information Commissioner's Office, Open Rights Group, Big Brother Watch.
- FOI: mySociety / WhatDoTheyKnow.
- Official action: UK Parliament Petitions, Electoral Commission, LGSCO (Local Government and
  Social Care Ombudsman), NAO.

**External petition sourcing:** surface petitions related to a specific council from external
platforms, link-only, with title, signature count, and link. No endorsement, no editorializing.

- change.org: match by council name / LAD. Use the change.org API where available; check their
  Terms of Service before any automated access.
- UK Parliament Petitions: official, has data; surface petitions referencing the council.

## Councillor attendance and public duties

Sourced facts about what elected members actually do. Bucket 1: our editorial responsibility,
source-gated.

- **Attendance ("presence in the assembly")**: from each council's meeting management system.
  Common UK vendors: Modular (Idox/Open Objects), InBrief (Civica), One Click Council, PubGuard,
  DotDotGov. Minutes list "Members present" and "Apologies received"; format and machine-readability
  vary by council and vendor.
- **Public duties / roles**: cabinet/leadership team and portfolios, committee memberships, and the
  leader or executive mayor, from the council's own leadership and committee pages. Ward and party
  come from Democracy Club (CC BY 4.0); Democracy Club does not carry portfolios or committee roles,
  so those need per-council ingestion.

**Strategy: pilot subset first.** There is no single national attendance dataset and coverage is
uneven. Start with 10 to 20 councils that have the most machine-readable sources (councils already
publishing structured meeting data, or using a vendor with an API), prove the normalisation pipeline
and the attendance/roles UI, then expand. The UI shows "attendance data available for N councils"
rather than implying full coverage.

**Normalised schema:**
- Councillor: id, name, ward, party (Democracy Club), roles[], source.
- Meeting: id, council, date, type (full council / committee), source.
- Attendance: councillor_id, meeting_id, status (present / apology / absent / not-recorded), reason if published, source.
- Role: councillor_id, role, body (cabinet / committee), start/end, source.

**Fairness caveat:** attendance must include apologies and their categories. Absence is not
dereliction (caring duties, illness, approved leave). Never present raw present/absent as a judgment.
Where a council publishes nothing, show "not available", never a zero (no-silent-fallback). This is
the same attribution discipline that feeds the responsiveness score.

**Open Council Data UK:** the user-referenced aggregator could not be reached from the build
environment; if it provides structured attendance/minutes under a usable licence it can replace
per-council scraping. Confirm its URL and licence before relying on it.

## Candidate reputation (high risk, strict rules)

This is Bucket 1 (our editorial responsibility), so the "not responsible for user posts"
shield does NOT apply. To publish a councillor's reputation we must follow all of:

1. Public records only: register of interests, published standards findings, audit findings,
   regulatory sanctions, court records.
2. Every item carries a source link and date (the source-justification rule).
3. Allegation is kept visually separate from proven fact. Never present an allegation as fact.
4. The subject gets a right of reply, shown alongside the item.
5. Spent convictions are excluded (UK Rehabilitation of Offenders Act 1974).

A scandal aggregator without this pipeline is a defamation risk and must not be built.

## Responsiveness score (councillor)

A transparent, sourced score of how a councillor responds to public enquiries and requests.

Score only what the individual controls:
- Replies to direct public enquiries routed through us (sent / replied / time to reply).
- Meeting attendance (from council minutes / Open Council Data UK).
- Declarations of interests filed on time (register of interests).

Do NOT score:
- Council-wide FOI response times (officers' performance, not the elected member's).
- Any administrative performance the individual does not control.

Rules:
- Methodology is published and the inputs are shown. No black-box score.
- Right of reply: the councillor can dispute, and the dispute is shown with the score.
- Missing data renders as "insufficient data", never a low score (no-silent-fallback).

## Calendar

An aggregation layer over Bucket 2 events (protests, meetings, strikes) plus Bucket 1 official
dates (elections, council meetings, FOI deadlines). One unified per-council calendar view.

## Data model note

Every fact or reputation item carries a `source` object `{ url, publisher, dateAccessed }`.
The UI renders the source inline. Items without a valid source are not published.

## Error handling (no silent fallbacks)

- A fact with no resolvable source is not shown.
- A responsiveness score with insufficient attributable data shows "insufficient data", not a
  number.
- External petition or resource fetch failure surfaces an error, not an empty list.

## v1 scope and build order

The source-citation pipeline is the foundation; the risky features depend on it.

1. Source-citation pipeline (the `source` model, inline rendering, the no-source gate).
2. Sourced facts (composition, tax/spend, election dates, FOI).
3. Nostr action tools: polls and community petitions (companion spec).
4. External resource directory + external petition sourcing (change.org, Parliament).
5. Calendar aggregation.
6. Candidate reputation + responsiveness score (last; depends on the source pipeline).

## Risks

- Candidate reputation and the responsiveness score are the highest-risk features; both are
  gated behind the source pipeline and the right-of-reply flow.
- News-article sourcing: link and short attributed excerpt only, never full republication.
- change.org automated access may be restricted by ToS; prefer the API and verify first.
- The responsiveness score is only fair if it scores attributable behaviour; misattribution is
  itself a defamation risk.
