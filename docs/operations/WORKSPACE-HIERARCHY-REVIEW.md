# Workspace hierarchy review

FE-082 follows the owner's Reports screenshot and the earlier [launch
review](LAUNCH-READINESS-REVIEW.md). Reviewed locally on December 7, 2026, after
`07ea1bb0`, on `feat/fe-038-owner-entry-and-beta-invitation`. Publication
remains held. This review changes task structure; it does not claim that a
passing page-load inventory established usability.

## Changes and completed jobs

| Surface | Result |
| --- | --- |
| Reports | A compact, read-only queue opens one canonical report record. Decision, Assignment and Platform administrator have separate homes. Existing links redirect to the record. Queue filters survive actions and related product/business tasks. |
| Product editing | Web and native share four named sections and one retained draft/Save/Cancel group. Existing products open an overview; adding starts in Product details. Hidden required web fields reveal their section. Native order size, supply unit and availability use bounded choice sheets. |
| Owner navigation | Account groups Your showroom, Business information, and Account and support. Your page uses quiet rows within Page content, Appearance, and Sharing and access. Existing destinations and business identity remain. |
| Administrator overview | Operational work and administration have separate groups. Duplicate creation/shortcut controls are removed; creation remains in its relevant directory. |

Actual installed Google Chrome exercised 1440px desktop and 390px/320px phone
web, and Expo at localhost8082. A 28-state narrow review covers en/am/om/so
owner and administrator hubs, report queue, staff directory and verification. A
further 24 translated report/product-section states were checked at all three
widths, plus 20 narrow Expo owner/section/sheet states using the generated
catalogs. Settled reviewed main content has no Axe violations or document
overflow. Screenshots, failed attempts and UI-only interaction videos remain
protected under `.local/hierarchy-review/`; they contain synthetic local work,
not public assets. Full-session recordings that could show disposable sign-in
codes were removed; the retained videos start after authentication.

Real local Auth, API and PostgreSQL outcomes cover:

- Owner Add through multiple sections, one Save and reload/readback of name,
  price and availability; Cancel/Keep/Discard leaves the saved product unchanged.
- Expo section and choice-sheet navigation, retained input, Cancel/Keep/Discard,
  and a real mobile API Save/readback of the changed name and price.
- Filtered reports → record → related product Cancel → record → exact queue;
  Claim, rejected resolution while content remains visible, and Dismiss with
  persisted status and read-only terminal reload.
- Support Claim, named administrator handoff, withdrawal of staff decision
  controls, administrator Dismiss, canonical/legacy entry and owner/anonymous
  denial. A related business status editor's Cancel and Back retain its queue.
  The final return replay reused the already-owned business report after the
  public endpoint correctly rate-limited further synthetic reports.

A short actual Android API 35 x86_64 session used existing isolated
`com.africmade.qa` with current JavaScript via temporary Metro on 8093, local
API/Auth and synthetic native map. Inspected screenshots cover the product
overview, keyboard, section Back, choice sheet and retained draft. Hardware Back
closes the keyboard, returns a section to the overview, then prompts before
leaving dirty work; sheet Back closes the sheet first. Keep retains the draft.
Discard leaves PostgreSQL unchanged; a subsequent native Save persists only the
intended name change and retains sibling selling facts. The disposable owner
signed out and the task's emulator and temporary Metro server were closed. No
new EAS build, production signing, Firebase or Play artifact was used.

## Siblings and review decision

Staff already uses directory → account record → focused edit, with one Manage
entry per row. Verification already separates queue → case → named private
evidence checks and scoped review actions. Account settings separates summary,
profile and notification tasks. Public showrooms already separate products,
story, evidence and contact/inquiry actions. These structures were retained;
adding more pages everywhere would not address the reproduced Reports problem.

Agent visual decision: PASS for the changed hierarchy and complete tasks on the
reviewed source. A settled 390px geometry replay checks each product section:
the long-form action dock ends at 780px, exactly above the fixed 780–844px
navigation; the short publication task keeps both controls in normal reachable
view. Earlier multi-width captures included intermediate smooth-scroll frames,
so those frames were not treated as evidence of a settled control position. The
screenshot's repeated moderation forms are absent from the queue; the product
overview groups its four destinations in one navigation list; secondary
decisions have named, bounded homes. Qualified native-language review,
independent customer/staff usability review, physical devices and iOS remain
unqualified. Catalog parity and an agent review do not establish those outcomes.

## Verification and source

Runtime/UI source digest: `72c81f0dc9ee276bdbfa` (SHA256 prefix over 695
production app/component/mobile/library/locale/package inputs, including new
files). Focused report/navigation/action tests verify role denial, reviewed
versions, bounded origin and terminal read-only states. Product tests exercise
actual React controls, hidden-field validation, retained files/options, guarded
exits, choice selection/focus and every editable selling-summary field in one
payload.

| Gate | Terminal result |
| --- | --- |
| Complete quality chain | All 80 top-level stages passed on the frozen app inputs, including types, security, PostgreSQL, media, localization and specification checks. |
| Web/shared/native UI regressions | 511 passed, zero failures or skips. |
| Production web build and real acceptance journeys | 31/31 passed, zero skips; final browser run 5.3 minutes. |
| Mobile contracts/API, native rendering, build/release safety and types | Passed. |
| Android JavaScript export | Passed; this is a local development export, not an EAS/release build. |
| Actual Chrome/Expo/installed Android jobs | Passed within the coverage and qualification limits above. |

The quality chain was resumed after classified test-driver/binding failures:
stages 1–20 passed in the final full invocation, 21–42 in the first
continuation, and 43–80 in the final continuation. The corrected Access render
fixture uses the actual pure navigation helper and checks report-origin fields.
No valid earlier stage was dropped or relabelled successful; only affected
failed stages were replayed. Protected receipts retain each command, exit and
continuation timing. The first acceptance attempt finished 30/31; its outdated
video navigation driver was repaired, then the entire
production-build/31-journey run passed. No remote build gate, deployment, EAS
charge or Play upload occurred.

Initial failures remain in protected receipts: a blank TSV line prevented new
labels from generating, and two newly explicit labels needed translations. These
were repaired, catalogs regenerated and actual translated web/Expo states
replayed. The browser review workflow now requires successful catalog
generation/checking and observing changed language labels before accepting that
review. Older video-review and retained-product-kind browser drivers still
expected the flat editor; they now enter their named section without removing
saved-kind, explicit conversion or video request/approval/persistence
assertions. Other failures: sandboxed Chrome launch was an execution
restriction; changed native imports required updating explicit test ports; test
drivers needed the actual Cancel link, searchbox and bigint response contracts.
A source regression that omitted three native selling-summary inputs was
repaired and is covered by a new edit/payload regression. An accessibility check
during the installed modal's opening animation was replayed after the actual
dialog settled. No authority, rate limit or validation was relaxed. The changed
existing capture script's public static selector cannot admit its `tests/`
companion; an equivalent finite graph check using the same compiler checked all
50 inputs with zero diagnostics, without changing the selector.

No schema or retained example facts changed, so every existing showroom/account
receives the new UI without a demo reseed. Cleanup removed the one private test
business/identity, six owned products and five exact synthetic reports with
their notifications. Readback found no owned records remaining and all 66 demo
businesses/shared media intact. Public rate limits were retained; no shared
counter was reset. Existing community tile/Gmail configuration, paused monitor
and closed-testing-only policy remain as agreed. Production deployment and
Android upload require admission of this reviewed batch.
