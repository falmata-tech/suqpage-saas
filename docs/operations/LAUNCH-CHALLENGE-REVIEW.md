# AfricMade launch challenge review

December 7, 2026. This is a further local challenge of the
[launch journey review](LAUNCH-JOURNEY-AND-CAPACITY-REVIEW.md), on the same
unpublished review branch. Final runtime/UI digest: `5eb66eaabbcb206725ab`
(699 inputs). Final local qualification passed. Publication remains held for
the combined review batch.

## Reproduced findings and repairs

The fresh screenshot review found two related problems that route loading,
document overflow checks and Axe did not identify:

- Account security's Sign out button and account-deletion link overlap on
  phones. Its page-heading layout changes to block below 620px, losing the
  action spacing. The shared account page now uses the existing wrapping
  action group, retaining an 8px gap and the same role/authentication behavior.
- Links styled as buttons paint their padding outside an inline line box. On
  the owner's Page address screen, the back link ends at y155 while the heading
  starts at y142: a 13px overlap. Shared `.btn` and `.small-btn` styles now use
  inline flex layout, centered content and a 44px minimum height. The link's
  actual box participates in flow; the measured back action now ends exactly
  where the heading box starts, with no overlap. Destinations and form behavior
  are unchanged.

FE-026 was updated before both repairs. Master section 19 already requires
contained, reachable touch targets; these changes implement that existing rule.
No dependency, data model, provider setting or native source changed.

Two maintained actual-route regressions in `tests/acceptance/app.spec.ts` cover
account-action geometry, hit testing, account-deletion return, sign-out/session
clearance, and the owner back link's height, heading separation and destination.
They assert browser outcomes rather than the spelling of CSS declarations.

## Fresh evidence

Installed Google Chrome 158.0.8127.108 ran in isolated headless contexts, with
local Auth/API/PostgreSQL and synthetic map tiles. This is actual browser
execution, not independent human research or installed Android evidence.

| Check | Observed result |
| --- | --- |
| Reverse-order web role/route sweep | 78 states at 1440/390/320px completed. |
| Replay after the shared style repair | All 78 states completed; zero measured styled-link/heading collisions, document overflows or main-content Axe violations. |
| Account actions after the shared repair | 64 role/language/width combinations passed geometry, minimum hit-area and center hit tests; 16 additional 844×390 short-landscape cases passed. Roles: producer, team member, operations manager and administrator. Languages: English, Amharic, Afaan Oromo and Somali. |
| Expo preview | 42 visitor/producer states at 390/320px completed, with no Axe violation. Native source and API code are unchanged by these web repairs. |
| Actual Expo jobs | Products → Edit → Products → Add opens an empty draft; exact producer search → marker → showroom → Back retains search/map → product search passes using real local data. |
| Original moderation concern | Actual administrator and operations queue → canonical report record → Back jobs passed after the shared repair, retaining the nondefault Unassigned filter at 1440/390/320px with no main-content Axe violation. No report was changed. |
| HTTP route checks | 76 public-read/anonymous-denial checks across 35 templates passed. |
| Additional search challenges | 48 paired web/mobile criteria cases passed count/page/record agreement or equivalent rejection: Unicode, oversized/literal queries, no results, extreme/invalid pages and conflicting filters. This is correctness evidence, not another traffic benchmark. |
| Exposed internal links | All 258 role-specific link checks succeeded. These are HTTP link reads, not 258 completed business jobs. |
| Timed PostgreSQL/public-adapter traffic | 500 businesses / 10,000 products: 100 popular concurrent searches, zero failures, p95/max 1,878ms. Twenty distinct pages at concurrency 5: max 4,032ms. Default pool remains four; legacy/typo checks meet the unchanged 2.5-second budget. This does not qualify 100 distinct simultaneous searches or hosted capacity. |

Cross-adapter parity alone cannot detect a defect shared by both adapters. The
maintained PostgreSQL fixtures and full user jobs supply separate expected-count
and saved-outcome checks. Unsupported query parameters are not treated as
promised range-filter features.

The agent inspected fresh phone contact sheets and focused repaired states,
including 320px English/Amharic account controls, the owner's Page address,
staff management and the public showroom. The source-bound visual checkpoint
passes. Existing broader source-matched visual evidence remains distinct from
these new captures. Technical language fit is not a fluent-speaker review.

## Failure classification and evidence hygiene

The initial sweep recorded two development browser timing errors on retired
administration URLs; the shared-style replay recorded seven of the same
negative-timestamp signature on redirecting pages. Their stack comes from the
compiled React `flushComponentPerformance` timing code. Controlled replays
retained the correct authorized redirect; anonymous development redirects
reproduced timing errors while three equivalent production anonymous redirects
completed without them. No private data appeared, and no production error was
reproduced in those checks. Diagnostics were retained, not suppressed; no vendor
patch or configuration change was used to hide them.

The first account center-hit probe used a generic nearest-scroll helper, which
placed a target behind fixed navigation in one Amharic/tablet-width state.
Its failed receipt remains. Settled fonts and actual end-of-task scrolling,
followed by rectangle and hit testing, qualify all 80 final layout states. The
separate production regression also follows the real deletion/Back/sign-out job.
Actual Tab sequences reached Sign out after nine stops with an unobscured focused
center at English 390px and Amharic 844px. An initial zero-delay probe sampled
before browser scrolling settled; its unchanged-source replay after settling
passed the same hit test.

A supplemental product-navigation capture reused the initial Market filenames.
Review caught the mismatch between route metadata and product screenshots.
Those overwritten images were retained separately, and a fresh anonymous Market
capture with actual markers restored the evidence. Workflow guidance now calls
for separate capture names per job and checking the captured route before sheets.

An intermediate qualification passed 32 browser journeys and 19 initial quality
stages. Discovery of the shared inline-link defect superseded its earlier
snapshot. The source guard rejected that qualification before the timed stages;
it is not represented as final-source evidence. Final qualification uses a
separate frozen runtime/test-input manifest and separate logs. Timed search
checks wait for the production build, browser jobs and disposable stack cleanup.

## Final gate status and limits

The final production build passed. All 33 acceptance journeys passed in 5.9
minutes with zero skips, including both new actual-route regressions. All 82
quality stages passed, including 512/512 shared UI tests without skips. The
final runtime and test-input digests match the frozen qualification manifest.

Final read-only local aggregates found zero audit-owned HTTP/layout Auth
identities, visit-test roles or HTTP schemas; all 66 example showrooms remain.
No disposable browser-test stack remains running, and the exact acceptance
temporary root was removed. Existing user previews were not stopped. The
scoped local commit/readback completes this task; transient evidence remains
private and publication stays held. Private receipts and before/after images are under
`.local/launch-followup/`; none of those transient artifacts are committed.

Agreed community-tile, Gmail SMTP, paused-monitor, physical-device/iOS and
publication boundaries remain. The emulator stayed off because no native code
changed. No hosted traffic test, customer communication, remote CI, deployment,
EAS build or Play upload was performed. Production capacity and external-provider
availability are not certified by this local pass.
