# Launch UI and workflow review

The later [workspace hierarchy review](WORKSPACE-HIERARCHY-REVIEW.md) addresses
the owner’s Reports screenshot and structural UX feedback; the evidence below
remains bound to this earlier source.

Reviewed locally on December 6, 2026, on
`feat/fe-038-owner-entry-and-beta-invitation`, following `88c921cc`.
This is a second, deeper pass after [the integration audit](WORKFLOW-AUDIT.md).
Runtime/UI source digest: `098cfbfc9b02875bedb96` (SHA256 prefix; 1185 app,
component, library, mobile, package, script, test and locale inputs).
Publication remains held: no push, remote build, merge, deployment or Android
upload is admitted by this review. Final local gate results and qualification limits are recorded below.

## Findings and repairs

| Priority | Reproduced finding | Repair and evidence |
| --- | --- | --- |
| P2 | Privacy and deletion instructions still named a personal mailbox, contradicting the approved support identity. | Canonical platform contact now drives web/privacy/native deletion display and composition plus the beta invitation. Actual Chrome checks cover all four offered languages at 320px; actual native action tests verify recipient and missing-email-app recovery. SMTP configuration is unchanged. FE-070. |
| P2 | The installed React Native Web DOM adapter dropped composite accessibility selection/range state. | Explicit checked/selected/pressed/range aliases across location, language, tabs, gallery and color controls; native properties remain. Real installed-adapter SSR tests and settled browser Axe checks pass. Arrow/Home/End color changes and Cancel/Discard were exercised through actual Expo controls. FE_BASE. |
| P2 | The browser-preview map had an accessible label without a valid landmark role. | Give the named map a region role; the real Expo Market accessibility recheck passes. FE_BASE. |
| P2 | Shared native muted text reached only 4.45:1 on the warm surface. | Adjust the shared color to `#5e6e75` and inspect sibling public/owner surfaces. No per-screen contrast exception. FE_BASE. |
| P2 | Queue filters were visually indistinct, and report references/dates/actions crowded together. | Restore missing shared toolbar wrapping, 8px gaps, record-header spacing and current-filter colors. A final measured check found 22px assignment dropdowns; shared toolbar selects now fit the phone content width at 44px height, with all four offered locales reviewed. Actual inquiries/reports/verification filter changes and Back replay pass. FE_BASE. |
| P2 | An ineligible/paused reviewer opening verification saw a generic connectivity error. | Catch only the fresh authorization403; show a localized access explanation and Support return without evidence/actions. Unexpected/backend errors still throw. Narrow Somali review caught an overlapping multiline return link; using the existing44px small-button treatment fixes it. Four-language recheck passes. FE-080. |
| P3 | An unsuccessful catalog search told an established producer to add their first product. | The empty filtered state offers Clear search within the same business. Real Chrome clears to the populated catalog and Back restores the unmatched search. FE-016. |
| P3 | The existing scoped fingerprint matcher override had a newly disclosed low-severity advisory. | Advance only minimatch 11.0.8→11.0.10; keep fingerprint 0.20.16 and its compatibility guard. A separate clean locked install reports zero vulnerabilities; actual consumer path/negation/hash/adversarial checks pass. DEP-042. [Advisory](https://github.com/advisories/GHSA-3924-r96c-gp9w). |

The stale seven-day local mobile API was also refreshed: the same real local
owner token initially received405 on3102 while current source on3145 returned200.
After refreshing only that isolated API runtime, both returned200. This was a
local environment problem, not a production API repair. No Auth/CORS relaxation,
role grant, real certification, customer mutation or provider migration was used.

## Entry coverage and completed jobs

The [fresh route ledger](LAUNCH-REVIEW-ROUTES.md) distinguishes 98 web role/query
entries, 42 settled Expo screen/task states and 75 bounded HTTP checks. These
reconcile 68 web page templates, 15 Expo screen files and 35 HTTP route files.
Web active routes were captured at 1440/390/320px. Phone end scans were replayed
with a viewport-relative scroll threshold; short pages and inner mobile scrollers
were inspected rather than counting only their initial viewport.

Isolated installed Google Chrome (Playwright `channel: chrome`, headless)
supplied the focused route, visual and action evidence. This is not a claim
that the owner has approved the visible desktop-browser experience.
Local managed Auth, application APIs and PostgreSQL supplied real identities,
commands and saved outcomes. Automated maps use synthetic tiles/backgrounds;
they do not benchmark or stress the public community tile service. No successful
business command was mocked for the following jobs.

| Completed job | Outcome |
| --- | --- |
| Owner verification → staff → administrator → owner | Three actual document uploads, eligible staff claim and three recommendations, separate admin approvals, owner reload and the exact ten persisted audit events agree. Populated evidence, recommendation and approval views were captured at 1440/390/320px. |
| Owner Support → assigned staff → owner | Real intake, required Join chat, staff reply, owner reload/reply, staff reload, exact persisted messages and End chat pass. No staff availability or queue configuration changed. |
| Expo Support across web staff and mobile owner | Existing staff reply appears; Reopen, send acknowledgement, exact database message, Back/return and End chat pass. An optimistic bubble alone was explicitly rejected as persistence proof. |
| Menus and Alerts | Owner/staff/operations/admin drawers and Alerts open/close with focus return. An owner sound preference was saved, read back through the actual API and restored. Full-body Axe includes portaled dialogs. This is not an OS push-delivery receipt. |
| Owner mobile navigation | Sixteen actual Account/menu/edit/preview/Back/Cancel task states pass with settled content and no Axe findings. Independent route-state sweeps do not substitute for these transitions. |
| Catalog search recovery | Unmatched search → Clear search → populated same-business catalog → Back preserves the search. |
| Restricted and retired pages | All20 boundary entries have final passing outcomes, including the streamed private-preview404/noindex and absent private showroom. Initial heading/metadata-selector failures remain recorded. |

No Axe findings remained in the 78 active web main regions, 42 settled Expo
states, 16 changed public/denied-review language states, 10 dialog/filter states,
five populated verification stages and three populated web Support stages.
These are distinct observations, not one invented test total or a claim of full
screen-reader qualification. Decorative screen-reader-only headings/labels were
excluded from the initial geometric-clipping false positives after inspection.

## Installed Android

A separate local debuggable x86_64 QA client (`com.africmade.qa`) was built and
installed. APK SHA256:
`86886b7304cbd62f510eca0305abcee63c42bb4acad72eaec2210b169c99397c`.
Current native UI source was loaded through the audit's Metro 8093 with local
Auth/API and a synthetic MapLibre background. This consumed no EAS build credits
and used no production signing/Firebase credential.

Actual Android checks passed search → product → inquiry; software-keyboard Back
keeps the draft, subsequent Back reaches the product and original search;
real email-code owner sign-in; system photo picking → preview → save → parent;
stored image pixels match the synthetic selection and anonymous read is 401;
owner About keyboard/System Back → Keep editing → Cancel/Discard returns safely
with the authoritative saved draft unchanged. The crash buffer contained no QA
crash. Native screenshots were inspected, including keyboard and draft guard.

The test account was signed out, the owned picker image removed and original
IME setting restored. This task's emulator and Metro 8093 were shut down. Existing
user preview sessions were retained. The later dependency delta is a fingerprint
build-tool patch, not a rebuilt/signed release; clean installation, real consumer
compatibility and final Android JavaScript export qualify that separate delta.

## Evidence quality and cleanup

Initial failures and rejected/loading-only screenshots remain in the ignored
`.local/launch-deep-audit/` receipts. Important harness corrections include
waiting for streamed redirects, checking every noindex metadata tag, selecting
an exact support reference rather than an ambiguous repeated subject, performing
the required Join action, completing the real draft-discard confirmation, and
waiting for a send acknowledgement/database commit. No product authority or
success response was changed to satisfy these checks.

Agent visual decision: **pass for the inspected states and repaired flows**.
All 26 web route contact sheets and 14 settled mobile contact sheets were viewed,
with changed-language, menu/dialog/filter, desktop showroom, populated
verification/Support and Android frames inspected separately. Screenshot review
caught the Somali wrapping defect that the automated Axe result did not detect.
This is one agent's visual decision; no second independent reviewer or native
speaker was claimed. Earlier interaction videos remain separate evidence on
the earlier source, not new native motion evidence for this batch.

The first full acceptance attempt could not boot its disposable database: Docker
saw the macOS temporary encryption-key bind as a directory although the host saw
a valid 64-hex file. No browser tests ran on that attempt. Only its own stack was
stopped/removed; the retry uses `TMPDIR` under the Docker-shared, private audit
workspace. Other projects and the normal local Supabase stack were untouched.
The second startup attempt reached setup but its long temporary path exceeded
macOS Unix-socket limits in the `tsx` child. It also ran no browser tests. The
final retry uses a short private `.local/qa-*` root (IPC bound 98 characters),
removing only that created directory after the runner exits.
The late CSS-only 44px correction was independently replayed before the acceptance
retry; earlier quality stages had unchanged relevant inputs, and all subsequent
UI/build checks consume the final styles.

The private synthetic business, two owned Support cases, its local Auth identity,
three stored verification documents/events and uploaded private cover were
removed. Readback confirms no owned application records or private cover remain;
all 66 example businesses and shared seed media are preserved. The restored owner
alert preference was verified before cleanup. No production example was reseeded
because this batch changes no example facts or schema.

## Gates and release limits

The final production web build and complete acceptance replay passed 31/31 jobs
in one 6.2-minute browser run; the two earlier infrastructure-startup failures
remain recorded separately. The shared UI suite passed 499/499 with zero skips,
including the six new regressions. The standalone mobile contract/API and rendering suites also pass.
`npm run check` completed successfully through all 80 top-level stages, with
no failed or skipped shared UI cases. Both broad suites have terminal success
receipts; no partial run is presented as a full pass.

Storefront-accent checks, localization, web/mobile types, mobile build safety,
Android JavaScript export, 242-spec validation and the full locked dependency
audit pass. The clean install probe also passed the normal reviewed postinstall
and actual decoder/fingerprint consumer checks; its copied modules were removed.
The final source digest above excludes documentation-only evidence updates.

Intentional boundaries remain: community map provider, current Gmail SMTP,
paused ongoing monitor, deferred physical devices/iOS, and closed-testing-only
Google Play publication. This pass does not requalify production SMTP delivery,
real browser/background push delivery, external contact apps/provider playback,
Play enrollment or a signed release installation. Expo's local unconfigured
notification capability is not evidence of production push delivery. Staff/admin
platform operations remain web workspaces; a native staff dashboard is not claimed.

The exact signed release and live readback must be qualified when the owner
admits this reviewed batch for publication. No finite route audit proves the
absence of every possible future bug or replaces real closed-tester feedback.
