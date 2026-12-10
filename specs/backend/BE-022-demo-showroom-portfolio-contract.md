---
id: BE-022
title: Demo showroom portfolio contract
status: in_progress
related: [DEP-041, FE-023, BE-013, BE-021, BE-023, DEP-019, DEP-045, BE-056, DEP-046]
owners: [backend, design-systems]
last_updated: 2026-12-09
change_level: L2
---

# BE-022 - Demo showroom portfolio contract

## Problem and outcome

Generic theme expansion currently supplies incomplete fixture identity and media.
The reset adapter needs one explicit, validated source of fictional customer
content and art direction so publication cannot silently fall back to shared
heroes, empty logos, repeated products, or unreviewed color choices.

## Domain invariants

- Every active demo handle resolves to exactly one creative profile.
- A creative profile contains customer intent, palette request and advice, a
  complete safe custom palette, an admitted component profile, project copy,
  logo and media references, and exactly four unique offerings.
- Offering slugs are unique within a business; all four are published and have
  non-empty image references.
- Logo, hero, offering, and booth paths are normalized local managed paths.
- Showroom and offering video references are independently derived from a
  controlled production-family allowlist. An unmatched active fixture fails
  validation rather than silently receiving an unrelated video.
- Newly generated hero and offering raster derivatives use bounded WebP fixture
  assets; hero files stay within 300 KiB and offering files within 150 KiB.
- The design manifest is generated through the existing parser. Invalid colors,
  unreadable role pairs, unknown components, or incompatible composition data
  fail reset instead of falling back.
- Fixture facts stay explicitly fictional and do not gain exported fact-source
  authority merely because they are committed.
- Fictional provenance belongs to fixture metadata, briefs, and audit evidence.
  Published descriptions and process copy must remain neutral and useful without
  leaking seed, test, fictional, or provisional-copy terminology.

## Scenarios

```gherkin
Scenario: Complete portfolio is materialized
  GIVEN all 66 creative profiles and reviewed media exist
  WHEN the local setup adapter resets the disposable database
  THEN it publishes 66 admitted snapshots with four offerings each
  AND every public discovery record uses its own logo, hero, and booth references

Scenario: A creative profile is incomplete
  GIVEN one profile has a missing media file, palette role, or offering
  WHEN fixture validation runs
  THEN the gate fails with the affected handle and field
  AND completion evidence is not recorded

Scenario: Existing tenant behavior is exercised after reset
  GIVEN the portfolio has been republished
  WHEN tenant-negative and inquiry tests run
  THEN fixture richness does not alter authorization or inquiry ownership

Scenario: Fixture copy is projected to a public showroom
  GIVEN the fixture remains marked as fictional in its internal project record
  WHEN the setup adapter builds its published content blocks
  THEN public copy contains no seed or provisional-development disclaimer
  AND no unsupported certification, capacity, or verified-business claim is added
```

## Test plan

| Criterion | Level | Test path or planned ID |
|---|---|---|
| Profile completeness and file integrity | unit/fixture | `scripts/test-demo-client-portfolio.ts` |
| Internal provenance and natural public copy | unit/fixture | `scripts/test-demo-client-portfolio.ts` |
| Controlled production-video assignment | unit/fixture | `scripts/test-demo-client-portfolio.ts` |
| Snapshot and palette admission | contract | `scripts/test-showroom-benchmarks.ts` |
| Tenant and inquiry regression | security/integration | `scripts/test-security.ts`, `scripts/test-inquiries.ts` |

## Rollout and rollback

The creative source is consumed only by local fixture setup. A code rollback and
local reset restore the prior disposable portfolio; no database migration is
required.

## Readiness checklist

- [x] Complete profile invariant is explicit
- [x] Failure behavior is explicit
- [x] Existing parser and authorization boundaries are retained
- [x] Fixture-only persistence boundary is explicit

## Evidence

Evidence: `scripts/test-demo-client-portfolio.ts` passed on 2026-08-11 for the
66-showroom, 264-offering portfolio and its controlled production-video mapping.

The original 58-showroom admission passed on 2026-08-02. The current expanded
contract contains 66 admitted client-specific manifests, exactly four offerings
per showroom, 264 managed offering references, independent logo/hero/booth
paths, nine growing-factory profiles, and complete custom palettes. Current
verification is recorded in traceability.

## S12 capability coverage extension — 2026-09-20

The current standard-profile demo contract is FE-023's capability coverage extension,
with FE-048/BE-041/DEP-038 simplifying offerings/publication. Exact demo admission
and tenant-preserving before/after checks govern all fixture corrections. Each demo
has local fictional inquiry/support examples; existing records are never overwritten.
Private account identities and non-demo data are preserved. Public shared contact
writes depend on confirmed Alhayarband destinations and validated PublicContacts;
product handoffs use the same published contact object. No messages are sent.
Evidence: `scripts/test-simple-demo-seed.ts` and S12 protected audit/operation.

Accepted contact input: the user explicitly supplied `@alhayabrand` even if the
accounts do not exist. Demo Telegram/TikTok/Instagram/Facebook use this username.
Existing fictional public phone/email remain; WhatsApp uses that demo public phone;
website is `https://example.com`. These demonstrate link construction, not verified
external accounts or delivery. All eight contact actions must render, and WhatsApp/
Telegram/SMS handoffs must encode the selected products. Never auto-send messages.
Local missing demo owners may be created with protected generated credentials;
existing user rows and non-demo identities are preserved.

S12 focused evidence: `docs/SUQPAGE-DEMO-CAPABILITY-REVIEW.md`; all-66 fresh seed
and retained public-page contact checks, seven Featured days, split-word search,
14 desktop/phone browser captures and type/spec checks pass. Visual approval,
full release gates, task-scoped commit and hosted rollout remain pending.

## Evidence: verified rollout — 2026-09-21

Source `be134a247c8ea54b18b882f9e2368058f7fbc0ee` is published as Netlify `6ab0d349f099639821fa0f9a` at https://suqpage.com.
Full check, release, operations, all nine isolated provider browser scenarios,
artifact privacy and production dependency audit pass. Production schema 47,
64 updated demo pages/256 offerings, all 64 public routes, live search at
1440/390/320, email-only entry, private-route denial, health and www redirects
are independently verified. Mapped focused tests and earlier desktop/phone
reviews remain applicable; the owner approved this release.

Earlier dated pending-approval/local-only notes are superseded by this rollout.
No real external email was sent and no authenticated hosted account was used
for testing; those admission checks remain separate from local provider evidence.
Demo contact destinations are examples, not verified delivery channels.
See docs/SUQPAGE-RELEASE-2026-09-21.md for backup, rollback and limitations.

## Standalone example geography

Selected fictional examples may move from the dense Addis portfolio into six
distinct, previously unoccupied catalog towns. Use committed Ethiopian place
anchors and consistent city/zone/region and approximate public coordinates.
Only examples whose names and copy do not imply the old city are eligible;
preserve their public handles, account identities, media, products and links.
Keep dense city clusters and the deliberate shared-address examples intact.
The same assignments feed clean fixtures and the bounded existing-data correction.

Existing-data corrections admit explicit handles with `is_demo=1`, retain private
before-images, reject changed predecessors and update discovery plus reviewed
owner location atomically. Never reset the database, rewrite non-demo tenants,
change verification decisions or silently publish a hosted correction.

GIVEN the complete example portfolio WHEN clustered at regional zoom
(normalized zoom 7) THEN isolated town examples render as single showroom markers alongside
numbered dense clusters; counts conserve every example. Fractional zoom uses
actual 102px showroom frames and circle/showroom combined footprints: joining
must cease as soon as projected markers have room. Native 512dp zoom is
normalized to the web 256px world, preserving the same screen-space boundary. Zoomed-out aggregation
is expected and must not be disabled to force single markers.

GIVEN a moved example WHEN filtering its new city and opening its unchanged link
THEN its published showroom, authored local/published About story and owner location agree with the new geography
AND its old-city filter no longer includes it.
The six stories must name their reviewed destination rather than Addis Ababa.
Hosted correction preserves publication history and the simulator baseline/hash;
rehearse with exact before-images and reject unrelated or unexpected drift.

Tests: `scripts/test-demo-standalone-geography.ts`, existing map group and fixture
checks, bounded local database readback and real web/Expo navigation. Deployment
is a later admitted batch and requires a separately drift-checked demo data apply;
a code deploy alone does not rewrite existing locations.
