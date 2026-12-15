---
id: FE-023
title: Complete demo showroom portfolio
status: in_progress
related: [FE-014, FE-022, FE-024, BE-013, BE-022, DEP-011, DEP-019]
owners: [product, frontend, design]
last_updated: 2026-12-15
change_level: L2
---

# FE-023 - Complete demo showroom portfolio

## Show examples

Visitors can clear **Show examples** in Marketplace filters. The same browser
or app preference applies to the map, product results, and Featured. Counts,
filters, pagination, and clusters describe the visible businesses. Rechecking
restores the examples with the current search intact. Direct showroom links
remain usable and carry one compact Example badge.

Signed-in workspaces offer the same preference in account settings. Real rows
remain visible. Starter products and the practice inbox message give a new
producer material to explore. Practice messages have no live recipient, unread
count, or staff notification. Seeded people and conversations have a compact
Example badge based on their provenance. The preference never edits records.

Marketplace requests carry the selected visibility explicitly. Toggling it
preserves the current search and refreshes the two discovery views through the
discovery API. The default browse cache separates the two visibility states.
On mobile the first public discovery read waits for the saved preference.

## Problem and outcome

The earlier disposable local portfolio proved marketplace scale, but most of
its records looked like repeated test data. The expanded portfolio must remain
a credible example of the intended customer-to-designer workflow as fixtures
are added.

The outcome is a complete fictional portfolio in which every active showroom is
traceable to an authored customer brief and an advised art direction. Every
showroom has a recognizable logo, a corrected accessible palette, a deliberate
component composition, a business-specific hero, exactly four photographed or
illustrated offerings, a coordinated booth, and motion that honors reduced-motion
preferences.

## Scope

### In scope

- One durable project brief and art-direction record for every disposable client.
- Designer advice when a fictional requested palette is low-contrast, visually
  monotonous, or unsuitable for the supplied media.
- Business-specific logos, hero media, four offering records with media, and a
  coordinated marketplace booth.
- Independent component and palette choices based on content anatomy, buyer
  decisions, media character, and brand direction rather than an industry label.
- Published local fixtures and desktop/mobile visual admission for every client.

### Non-goals

- Production customer migration, automated logo generation for real clients,
  arbitrary components, tenant CSS, checkout, or verified factual claims.
- Replacing human design review with an automatic score.
- Requiring real businesses to provide exactly four offerings.

## Contracts

- The fixture portfolio contains exactly 66 active fictional showrooms and
  exactly four published offerings per showroom after reset.
- The 56 expanded creative records represent artisans, farms and growers,
  workshops, and small manufacturers. Repair-only services, import-only sellers,
  explicit large-factory identities, and `growing_factory` demo profiles are absent.
- The portfolio includes a small-batch animal-feed mill and a physical-art
  studio offering paintings, sculpture, carved wall pieces, and commissioned
  interior artwork. It contains no bottled-water or diaper-production demo.
- Every fixture references a non-empty logo, hero, booth, and four non-empty
  offering images that exist under managed public fixture paths.
- Every showroom and offering resolves to a reviewed production-video family;
  unknown content fails fixture admission instead of inheriting an unrelated
  default, and an offering may use a more specific video than its showroom.
- Each showroom recipe remains valid under the current immutable component-bank,
  typed-content, custom-palette, contrast, media-authority, and publication rules.
- Catalog search and filters remain explicit recipe properties; the compact
  Addis Metalworks benchmark retains search to exercise specification lookup.
- Every project brief records the fictional customer's request, customer goal,
  palette advice, final palette, logo idea, visual direction, composition reason,
  media plan, and review state.
- Internal fixture briefs and audit records identify demonstration businesses as
  fictional. Public showroom descriptions use polished, neutral language and do
  not expose seed, provisional-copy, or test-fixture terminology.
- Motion may vary by brief but must use admitted values and retain the existing
  reduced-motion behavior.
- Generated media is demonstration artwork and must not be represented as a
  verified photograph of a real business or product.

## Scenarios

```gherkin
Scenario: Team member inspects a complete fictional client project
  GIVEN the local fixture reset has completed
  WHEN the team member opens a project brief and its published showroom
  THEN the brief explains the customer request and designer decisions
  AND the logo, hero, four offerings, booth, palette, and components agree

Scenario: Fictional customer requests an unsuitable palette
  GIVEN a requested palette is too low contrast or visually repetitive
  WHEN the designer authors the fixture direction
  THEN the brief records the concern and an accessible corrected palette
  AND the published recipe uses the corrected colors

Scenario: Visitor uses a fixture on a small screen
  GIVEN a published fixture has expressive media and motion
  WHEN it is opened at 390 CSS pixels or with reduced motion enabled
  THEN content remains readable without horizontal overflow
  AND motion never blocks browsing, product review, or inquiry

Scenario: Visitor reads a demonstration showroom
  GIVEN the business is an explicitly fictional local fixture
  WHEN its published showroom is rendered
  THEN the customer-facing copy reads as a coherent showroom presentation
  AND fixture provenance remains available to staff without appearing as
  development or provisional-copy language on the public page

Scenario: Demo portfolio represents small-scale production
  GIVEN the disposable portfolio has been materialized
  WHEN its identities, offerings, and production-scale values are reviewed
  THEN every public fixture makes, grows, processes, assembles, or fabricates physical goods
  AND no fixture is a repair-only service, import-only seller, or large industrial manufacturer
  AND physical art and small-batch animal feed are represented by complete reviewed fixtures
```

## Quality impact

- Fixture generation is deterministic apart from committed reviewed artwork.
- No production or tenant-owned row is modified; the destructive reset remains
  explicitly local and disposable.
- Media files are bounded, locally served, and checked for existence and size.
- Browser evidence covers every portfolio showroom, not only representative
  component samples.

## Test plan

| Criterion | Level | Test path or planned ID |
|---|---|---|
| 66 briefs, complete media, four offerings | fixture/integration | `scripts/test-demo-client-portfolio.ts` |
| Natural public copy with explicit internal provenance | fixture/integration | `scripts/test-demo-client-portfolio.ts` |
| Reviewed showroom and offering video families | fixture/integration | `scripts/test-demo-client-portfolio.ts` |
| Valid distinct recipes and palettes | contract | `scripts/test-showroom-benchmarks.ts`, `scripts/test-demo-client-portfolio.ts` |
| Desktop/mobile presentation | production browser | `scripts/capture-demo-client-portfolio.ts` |
| Example visibility, saved preference, and signup starter UI | browser | `tests/acceptance/discovery.spec.ts`, `tests/acceptance/app.spec.ts` |
| Visibility before counts, private draft isolation, and retention of real conversations | PostgreSQL | `scripts/test-discovery-multicategory.ts`, `scripts/test-business-starters.ts`, `scripts/test-scalable-queries.ts`, `scripts/test-support.ts` |
| Existing inquiry, tenant, and recipe behavior | regression/security | `npm run check`, `npm run test:acceptance` |

## Rollout and rollback

DEP-019 rebuilds only the explicitly disposable local database and committed
fixture assets. Rollback is a normal Git revert followed by local reset; there is
no production data rollout.

## Readiness checklist

- [x] Fictional portfolio size and completeness are explicit
- [x] Design decision and media contracts are explicit
- [x] Accessibility, security, and data boundaries are explicit
- [x] Positive and failure evidence is identified
- [x] Production customer data is excluded

## Evidence

Evidence: `scripts/test-demo-client-portfolio.ts` passed on 2026-08-11 for the
66-showroom, 264-offering portfolio and its controlled production-video mapping.

The original 58-showroom admission passed on 2026-08-02. The current expanded
contract is 66 active fictional showrooms, 66 briefs/logos/heroes/booths, at
least 40 palette signatures, 56 small-scale expanded demos, and 264 independent imaged
offerings. Current browser and release evidence is recorded in traceability;
production customer publication remains excluded.

## Current capability coverage extension — 2026-09-20 (S12)

FE-048/BE-041/DEP-038 supersede custom recipes, production-only types and approval
queues for the live standard profile. The user requests complete existing-feature
coverage across all admitted demos. Every demo needs editable page/cover/video,
simple offerings, searchable identity/location, owner inquiry examples and support
history. Featured schedules and sponsorship demonstrate portfolio-wide roles rather
than marking every shop sponsored or pretending every video is a live broadcast.
One optional-price offering demonstrates Ask for price; absent obsolete options,
capacity, minimum order and lead time are intentional simplification, not gaps.

Shared Alhayarband public social/contact destinations are requested for demos only;
exact destination input is pending. Never guess contacts or replace private account
contacts, real customers, or automatic new-account starter defaults. Existing
inquiries/history must remain; only clearly fictional, local demo examples may be
added. Preserve a protected before-state and use exact handle admission.

GIVEN an admitted demo WHEN its owner opens inquiries/support THEN a clearly
fictional sample demonstrates those screens without messages sent externally.
GIVEN an admitted demo WHEN its products are searched and opened THEN media, public
contact actions and single/group inquiry flows use the same canonical page contacts.
GIVEN a non-demo business WHEN demo completion runs THEN its rows are unchanged.

Tests: extend `scripts/test-simple-demo-seed.ts` for per-demo inquiry/support coverage;
read-only retained-data audit and focused browser coverage. Spec remains in_progress;
contact wiring and browser acceptance depend on verified destinations. Master
sections 2/7/10/13/21 affected. No new feature/provider or production data write.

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

## Standalone map examples

BE-022 owns the six catalog-town assignments and safe fixture correction. The
public map retains both dense numbered groups and standalone example showrooms
at ordinary country/region zooms. Standalone markers open the same existing
showroom links on web and mobile; city filters and showroom location agree.
No names, handles or map clustering behavior change merely to force visibility.
Actual Chrome desktop/phone and Expo map review uses synthetic tiles; that proves
application layout and interactions, not public tile-provider availability.
