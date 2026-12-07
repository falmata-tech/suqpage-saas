# Local integration workflow audit

This is the unpublished owner-entry/beta/integration batch on
`feat/fe-038-owner-entry-and-beta-invitation`, starting at `183b7b69`.
Runtime/UI source digest: `965b0ccfb87ffb5260ca`. No remote build, push, merge,
web deployment or Android upload is admitted by this report.

## Coverage and outcomes

The [route ledger](WORKFLOW-AUDIT-ROUTES.md) reconciles 68 web page templates,
35 HTTP route templates and 15 Expo screen files. The browser sweep exercised
98 web role/query entries and 40 Expo screen/task variants; the HTTP sweep
made 75 bounded public-read/anonymous-denial/invalid-mutation requests. These
counts describe coverage of entries, not all combinations or completed jobs.

Actual Google Chrome was used for the desktop/320px route review and 390px Expo
review. Local managed Auth and PostgreSQL supplied real identities/data. Test
maps use synthetic tiles; provider video frames are controlled in acceptance.
The full acceptance runner uses its configured Playwright browser; its nested
launch workflow currently launches bundled Chromium. Do not label that child
as installed Chrome. No customer email, SMS, social message or push was sent.

| Job | Evidence and result |
| --- | --- |
| Buyer discovery and inquiry | Acceptance covers filter/search race recovery, retained map/product state, exact per-business inquiry, uncertain-response retry without duplication and owner Inbox readback. |
| Producer verification | Real local owner uploads all three checks; staff claim/recommendation, separate administrator approval, private download denial and public map badges agree with persisted events. |
| Account and workspace authority | Acceptance covers email-code signup/sign-out, private account contacts, owner/staff/admin workspace restrictions and operations navigation. |
| Owner product Save/return | Initial full run failed the five-second navigation assertion; the focused replay passed the complete job with explicit response acknowledgement, save/list return, media/content readback, staff options/visibility and buyer inquiry/owner Inbox. |
| Mobile owner edit | Real Expo email-code sign-in, Products → Edit → Save → database readback → list → reopen. Cancel → Keep editing retains the draft; Discard leaves the stored description unchanged. Original demo description restored through the real Save command and read back. |
| Mobile invalid deep link | Settled recovery heading, actual Back to account action and account destination verified in Expo after repair. Component regression also proves no private workspace read. |
| Private Support file | Both actual adapters pass controlled revocation/metadata-change/missing/initial-denial cases. Real isolated PostgreSQL + local file integration persists staff disable during storage, then confirms download denial and the saved disabled state. |
| Install and retired paths | Acceptance covers beta eligibility/invitation destinations, matched installation choices and retired transport/Tracking denial. |

## Fixes and failure classification

1. **Private file access during slow storage:** web and mobile revalidated access
   only before storage I/O. Both now recheck current case authority and exact file
   association before releasing bytes. The original failing response and repaired
   adapter/database receipts are retained. BE-018 owns the contract.
2. **Unknown owner section:** an invalid mobile owner deep link loaded the private
   home endpoint and produced an incomplete workspace. It now shows a localized
   recovery screen without that load. Existing valid sections and retired-route
   redirects retain their contracts. FE-053 owns the contract.
3. **Standalone mobile test setup:** the contract suite used controlled identity
   ports but omitted the PostgreSQL fixture now needed for session-fence checks.
   It now initializes and closes an isolated database when run on its own. No
   production authorization was weakened to satisfy the test.
4. **Verification gaps:** preserve request/response evidence and bounded save
   waits in the owner workflow. The complete replay passed without a product-code
   change for that timeout. Inventory routes separately from outcomes, and
   apply the [verification method](WORKFLOW-VERIFICATION.md) to future audits.
   The older DEP-002 paragraph allowing routine per-task publication was aligned
   with the owner's reviewed-batch release boundary.

Initial receipts remain in ignored `.local/integration-audit/`. The first route
failures included streamed redirects/not-found responses incorrectly judged
before settlement or by HTTP status alone. Rechecks assert the actual sign-in
and not-found/noindex/private-data boundaries. Expo on port 8083 was rejected by
the local API's origin policy; the admitted port 8082 passed. Expo web Auth is
intentionally memory-only, so the owner driver uses in-app transitions. Those
are harness/environment corrections, not reasons to weaken the product's Auth,
CORS or streamed-denial contracts. A loading-only admin screenshot was rejected
during visual inspection. The capture now waits for the administration heading;
a separate actual-Chrome replay captured settled 1440/390/320px states. A second
check reproduced a development hydration warning only while screenshot tooling
injected caret CSS. Capturing with the already-required `caret: initial` produced
zero client console errors and no issue badge; no application workaround or
warning suppression was added.

## Gates and visual decision

`npm run check` completed successfully: all 80 top-level stages ran, including
493/493 shared UI cases with zero skips. The full acceptance attempt completed
30/31 journeys; the failed owner job passed its focused 1/1 replay after the
response/navigation harness repair. All 31 distinct acceptance jobs therefore
have passing results across those runs, with the initial failure retained.
Focused repaired component tests pass 12/12; web/mobile types and the standalone
mobile contract/API suites pass. Counts from domain scripts are not inflated
into a single invented test total.

Agent visual review: **pass** for the repaired Expo recovery screen, mobile
Products result, and representative narrow web product editor, admin business
list, staff Support queue, operations verification queue, settled admin overview,
desktop product gallery and phone inquiry chooser. Controls and
headings remain readable/reachable in the inspected screenshots. This is a
source-bound agent decision, not owner approval or native-speaker qualification.

## Interaction recordings

At the owner's request, short real-Chrome phone-web and Expo recordings cover
showroom panel changes, product/Back return, retained inquiry selection, dialog
open/close, mobile contact choice and form scrolling. Timestamped action checks
and sampled frame sequences were reviewed; these selected sequences passed.
Protected local files are `.local/integration-audit/video/web-showroom.webm`,
`expo-inquiry.webm` and `review.json`. No Auth entry, submission, external send
or OS keyboard was recorded. The first driver attempt omitted returning from
the Story tab to Products; its failure is retained and the corrected sequence
uses the actual Products control. This is motion/layout evidence alongside the
separate saved-outcome checks, not installed-Android or persistence proof.

## Limits

A single agent performed this audit; no independent second person/agent review
was obtained. Requirements, rejected counterexamples and stored outcomes were
used as separate oracles. No audit proves that every workflow is understandable
to real users or that every future state is bug-free.

This pass did not launch an Android emulator or test a signed installation,
physical devices, native picking/maps/keyboard/system Back, background push,
real browser notification delivery, provider playback, external contact apps or
Play enrollment. Existing native CI receipts remain source/scenario-specific;
this browser pass does not replace them. Staff/admin platform management is
available through web; Expo owner coverage does not assert a native staff app.
The changed recovery screen and file authorization do not require a new native
build during local iteration. Installed-native qualification remains a release
step when the batch is explicitly admitted. Physical-device testing remains
deferred at the owner's request.
