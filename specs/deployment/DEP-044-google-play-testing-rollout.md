---
id: DEP-044
title: Google Play testing and store rollout
status: draft
related: [DEP-053, DEP-042, DEP-043, FE-055, FE-063, BE-051, FE-064, BE-052, BE-053, FE-052, FE-049, DEP-046, DEP-049, DEP-051, FE-070, FE-075]
owners: [product, operations, security]
last_updated: 2026-12-15
change_level: L4
---

# DEP-044 — Google Play testing and store rollout

## December 15 SEO/search release — Android version 10

The owner admitted the SEO/search batch for web and both existing test tracks.
PR #157 merged as `463de947`; its tree matches qualified PR head `e167a22c`.
Main Quality `49584639441` and Native Android QA `49584639912` pass. Netlify
production deploy `6b21655eb99ec583b41e534e` serves the web and API; live Chrome,
HTTP and public API readbacks passed. Search Console accepts the sitemap and
reports homepage/About indexed, with recrawl requests accepted.

One local AAB compilation from `128cd74ca70acdce9714c787f9ded76234ea1717`
produced the signed bundle and derived universal APK. The two later source
files change only a browser test helper and traceability, so runtime/build
inputs match main. No EAS cloud build credits were used. Existing signing key,
SDK 36, production API/Auth, Firebase client, app links, four ABIs, ZIP 16 KB and
all 50 native 64-bit ELF alignments passed inspection. AAB SHA256:
`d5858aeb5b97baaa4663bd66efe08551e492ffa824b78211cea92e5d49548d99`.
Universal APK SHA256:
`5f86d168c47751427ae79a3f8d756ba2ff49c97505a8644edff1cbcbaa54638d`.
The remote Expo counter for the verified standalone project/package was moved
from 8 to 10 and independently read back to protect the next build number.

The installed signed emulator journey passed product search, hiding examples
across process restart, restoring examples and producer sign-in. Preserve the
System UI startup stall and old helper's non-clickable Products-heading
selection separately from application failures. The owned emulator was closed.
Native CI additionally verifies full-query return navigation and the persisted
inquiry. Physical-device, actual push and Play-installed app-link proof remain
separate; no independent reviewer is claimed.

One exact bundle upload is reused from Play's library. Version 10 is **Available
to internal testers**. Alpha 10, the English description and current phone images
are submitted; Publishing overview reports **Changes in review**, with Google
quick checks/approval pending. Managed publishing remains off. Both independently
reloaded tracks select only the existing **AfricMade Closed Test** list of 12;
list membership does not prove opt-in or start the closed-testing clock. Public
production/open testing, countries and other apps are unchanged. The ordinary
missing-deobfuscation-file warning is retained; this build disables R8 minification.

The refreshed discovery frame is a genuine unedited Android capture. Four
unchanged screen images deduplicate to their existing version 9 assets; saved
order remains showroom, discovery, product/inquiry, About, producer sign-in.
The icon and banner remain appropriate. The full local quality sequence did
not complete its 10,000-product fixture insert; existing local concurrent-signup
pool/scale timing and hosted-load qualification limits remain in the
[launch checklist](../../docs/operations/PUBLIC-LAUNCH-CHECKLIST.md).

## December 12 local clarity-batch screenshot follow-up (locally verified; publication held)

GIVEN the clarity batch changes visible native navigation from Market to
Showrooms WHEN qualifying its local Play image candidates THEN capture all five
current screens in a short owned Android QA emulator session, inspect the
unedited1080×1920 frames and bind the manifest to current visible sources,
including shared navigation. Use only labelled fictional business data and a
synthetic map. Record the cached QA development-client/current-Metro provenance;
do not claim the new UI is the published version7 binary. The previously
published artifact remains historical evidence. No new release build, listing
upload or provider publication is admitted by this local review.

## Sponsor / Featured release — Android version 7

The owner admitted the combined release for live web and both internal and
closed Alpha testing, using the same existing consented 12-person list. Version
7 is available on internal testing; December 9 Console readback confirms the
identical artifact on closed Alpha is **Available to selected testers**, released
December 7 at 100% in the existing two countries.
Both saved tester selections were independently reloaded and verified. Managed
publishing remains off; Alpha publishes after approval. Public production and
open testing remain unauthorized and unchanged.

One local build, zero EAS cloud builds and one Play upload were used. Package,
signer, Firebase, production API/Auth and app links passed binary inspection.
Expo's remote Android version counter reads 7. The
[release review](../../docs/operations/SPONSOR-FEATURED-RELEASE-REVIEW.md) records
source/artifact identity, terminal CI, live web readbacks and qualification limits.
Internal opt-in prevents receiving closed tests until the tester opts out; list
membership alone neither enrolls testers nor starts the closed testing period.
Google approval is complete for version 7; genuine tester participation remains
an external step. The [saved listing review](../../docs/play-store/CURRENT-LISTING-REVIEW.md)
identifies older phone captures/banner and the public support-contact correction
for a later bundled store update; the current English description and icon match.

## S191 — signed Android version 4 verified locally

Protected main `74ce74e6` passed all five jobs in run `46192766022`. The
locked production audit reports zero findings. DEP-042 owns the URL-decoder
patch and its regression check. The retained signed v3 APK and the recovered
upload key independently match the pinned release certificate. The compiled
Firebase client matches the admitted app in AfricMade's standalone project.

A clean offline Gradle build compiled all four architectures. The packaged
Hermes bytes initially matched the preceding local APK and still contained
loopback API and Auth targets, so the candidate stopped before signing.
The recovery isolated Metro's transform cache, temporarily held the worktree's
local dotenv file, and rebuilt JavaScript and packaging with the same native
outputs. The final AAB and derived universal APK carry the verified production
targets and freshly compiled bundle. Preserve this check before every signature
and isolate local-profile Metro state when packaging hosted builds.

Independent inspection and comparison with the canonical v3 APK admit local
`com.africmade.app` version 4. The bundle and APK pass SDK 36, signer, launcher,
Firebase client, ZIP and 16 KB native alignment checks. Traceability records the
artifact digests. Installed-device testing was deferred at the owner's request.
Screenshots, push delivery, Play declarations and testing remain open.

## S188 — post-identity Android successor and current Play artwork

The signed version3 bundle predates FE-070/BE-059 S188 identity corrections and
must not be uploaded as AfricMade's next Play artifact. This step prepares the
same `com.africmade.app` package for a new local version4 build with the existing
signer and standalone Firebase project. It does not change app capabilities,
permissions, checkout, tenant data or provider configuration.

GIVEN the canonical signed version3 APK and current source WHEN development,
preview or production Expo configuration resolves THEN Android `versionCode` is
4 even if the input Expo config supplies an older code. The package, scheme,
display name, API target, app links and signing lineage remain AfricMade's.

GIVEN the current white-background native icon WHEN preparing the AfricMade
Play listing THEN the 512-pixel store icon is derived from that exact artwork,
its digest is recorded, and it is checked against the app's resolved icon.
Neither the retired dark icon nor old-package drafts are upload inputs.

GIVEN the frozen source, lockfile, tools and previous APK WHEN a local version4
compilation is proposed THEN re-run source, export, security and release gates,
compare the same-package predecessor, and inspect the resulting AAB and derived
APK independently. Any locked-tool advisory exception needs a new exact owner
approval for one artifact; the version3 exception is consumed. Play upload,
installed-device behavior and real push delivery remain separate gates.

Tests: `scripts/test-mobile-build-config.cjs`, current brand/artifact checks,
`npm run check`, `npm run release:web`, `npm run test:acceptance`, locked native
audit/export, main CI and independent signed-binary inspection. Traceability
records actual results and remaining limits.

### Standalone Expo project binding

The first v4 local attempt stopped before native compilation because its pinned
Expo project still belonged to the former `suqpage` slug. The owner approved a
separate `@falmatad/africmade` EAS project; its verified ID is
`1908b4c4-bdf6-4744-b373-8dc6979e54b0`. The prior Expo project remains intact.
Creating and linking this project does not create a Firebase sender credential,
qualify push delivery, admit another local build, or authorize Play upload.

GIVEN the independently verified AfricMade EAS project WHEN development, preview
or production Expo config resolves THEN the app slug and owner remain
`africmade` and `falmatad`, and the resolved public project ID equals that
verified standalone ID. A supplied old or unknown project ID fails before a
hosted build. The package, signer, Firebase client and API/Auth target do not
change with this binding.

GIVEN the prior project or an unverified project ID WHEN preparing the next
Android artifact THEN the release guard refuses compilation. Re-plan the
one-artifact DEP-044 advisory exception against the new source revision; the
stopped first attempt's approval cannot be reused.

Evidence: the reviewed EAS create-or-link plan, independent `eas project:info`
readback, resolved Expo-config and negative-ID tests, then source-matched local
and main CI gates. Qualify package-specific FCM/EAS credential binding and actual
push delivery separately under DEP-043.

## S187 — local Android version3 with S185 chat

The next installable AfricMade candidate includes the S185 transport chat
presentation and stable countdown already merged to main. It advances only the
Android build number for the same `com.africmade.app` package. Display name,
version name, signer, standalone Firebase client, API/Auth targets, App Links,
permissions and Play draft remain on their admitted sources. There is no hosted
build, Play upload or provider configuration change in this step.

GIVEN the signed canonical version2 APK and the merged S185 source WHEN the
development, preview or production Expo profile resolves Android configuration
THEN `versionCode` is 3, even if the base Expo configuration supplies 1 or 2.
The package remains `com.africmade.app`, the scheme remains `africmade`, and
the reviewed runtime targets and public Firebase client are unchanged.

GIVEN the current source and lockfile are frozen WHEN a local v3 compilation is
prepared THEN compare against the same-package version2 APK, verify exact source,
tools, client, signer, archive/runtime inventory, focused UI and config tests,
required release gates and integrated main CI. A fresh locked native audit must
pass or receive a new, explicit, one-artifact owner exception for its exact
findings and plan digest. The consumed v2 exception never carries forward.
One bounded local AAB compilation may produce a derived universal test APK;
native static inspection must bind both before the APK is called admitted.

GIVEN an Expo preview of S185 succeeds WHEN reporting v3 readiness THEN keep
that preview separate from the signed binary and physical-phone evidence. An
installed-device workflow, actual FCM delivery, managed CargoChatter routing,
Play upload and testing require their own gates. A failed compilation has no
automatic retry or broader provider permission.

Tests: actual resolved-config regression in `scripts/test-mobile-build-config.cjs`,
S185 web/Expo transport workflow evidence, `npm run check`, `npm run release:web`,
`npm run test:acceptance`, locked native audit/export and independent v3 binary
inspection. Traceability records results and limits after each gate.

### Verified S187 local admission

PR #52 merged as `16f2d9f5daa91538f532d2ed7d3b6e5c57103041`; its tree
`e6a43edf20b04c72cf6ef3bff39238978b7a41ab` equals the checked source.
All five required PR and main CI jobs passed. The disposable local full check,
clean web release and provider-backed acceptance passed with their separate
receipts. The exact one-build plan digest was
`91e90833f41b2d1e2de974ea478803089fe53b4af98bfc09d125de6cfc791710`;
the owner approved its four-high build-tool exception for this compilation only.

One local compilation produced the signed AAB and derived universal APK for
`com.africmade.app` versionCode 3. The AAB SHA-256 is
`eb263b277cc802bf14ef629049cb75a78b889dc707c19f33ccb980e83a1d89a7`;
the APK SHA-256 is
`96dfb15f55fd50c3f0fc69a179687ac4006f07b78759cb70e74865bfe17f2d5c`.
Independent static admission compares the previous signed version2, package,
signer, target SDK, non-debuggable manifest, compiled AfricMade label, all 35
brand resources, AAB/APK Hermes and 100 native libraries, 16-KB alignment, and
bounded private-material patterns. Its receipt is in traceability. No physical
phone, FCM delivery or Play upload was qualified, and the exception is consumed.

## Bundled Android version 8 candidate (December 13)

The homepage recovery and reviewed copy batch prepares version code 8 for the
existing AfricMade package. Confirm that code is unused in App bundle explorer
before compilation. Build once from the qualified source and compare the
signer, package, runtime targets and version with the verified version 7
artifact. Verify the actual installed Android path and read the saved Internal
and Closed Alpha track states. Both releases use the owner's existing tester
list with no membership change. Google review and availability are separate
outcomes. The public Production track remains outside this release.

## S181–S183 — local Android version2 candidate

GIVEN the new discovery/Featured/footer and FE-070 S183 icon/splash corrections
WHEN preparing the next local successor THEN resolve **versionCode 2** for
`com.africmade.app` in development, preview and production configuration, even
if the base configuration supplies the old code1. Preserve display version,
package/scheme, verified standalone Firebase project, existing signer and API/Auth
targets. Hosted EAS profiles/credentials, provider configuration and Play remain
unchanged.

GIVEN the retained S180 v1 passed canonical static admission WHEN admitting its
successor THEN compare against that same-package previous APK and require the
greater version code. Do not reuse first-canonical-release to bypass lineage.
The old v1 remains a historical artifact and does not contain these later fixes.

GIVEN the final source is frozen WHEN preparing compilation THEN qualify current
config/negative paths, fresh locked-tool audit and actual Hermes/runtime inventory,
all relevant local gates and the exact integrated main checks. Bind source, asset
and native closure, tools/client/signer, outputs and expiry in a fresh plan. A
consumed v1 exception does not authorize a new artifact. If advisories fail current
admission, obtain only the concrete new one-artifact security exception before
compilation. One bounded local AAB build and derived test APK are separate from
Play upload, real-device, push/FCM and closed-test qualification.

Tests: the existing actual-config test supplies stale base code1 and verifies
resolved2 for each admitted profile; retain generic version-lineage rejection
tests. FE-070 S183 owns mask/resource proof. Record current results in traceability
without relabelling prior source/binary evidence.

The one exact owner-approved compilation from published source `75092ef` has
produced the signed version2 AAB and its derived universal APK. Independent
static binary/artwork admission passes, including comparison with the canonical
v1 APK. The six-high build-tool exception is consumed by this one artifact; no
automatic retry or new compilation follows from it. The composed proof and
retained inspection failures are recorded in
[current delivery evidence](../TRACEABILITY.md#current-s181s184-delivery),
separately from installed-device, FCM/EAS, push and Play gates. S180's statically
admitted same-package version1 remains the canonical comparison artifact.

## S180 — standalone AfricMade Firebase project (in progress)

GIVEN an Android release is requested WHEN choosing its distribution track THEN
publish to AfricMade's existing Closed testing – Alpha until the owner explicitly
requests public publication. This standing destination persists for future
versions. General publish, deploy or continue instructions and production
eligibility do not grant public rollout authority. Confirm Google approval and
actual selected-tester availability independently of a successful submission.

GIVEN any Play Console work begins WHEN selecting the signed-in account THEN
switch to the owner-selected MarketVision Google account, independently verify
its MarketVision developer-account label and immutable ID, and bind operations
to that account. Earlier SuqPage/Falmata.app names and historical IDs do not
select the current account. Resolve unavailable or ambiguous access before
app-record, credential, declaration, upload or publication writes. Follow the
[account-selection workflow](../../docs/GOOGLE-PLAY-RELEASE.md#required-account-selection).

The owner selected a separate AfricMade Firebase/Google Cloud project,
superseding S179's Firebase binding under `suqpage` for the next build.
The existing registration remains intact. The approved S179 build plan was
not executed and must not be applied after this target change. The new project
and authentic client require independent readback
before changing the release policy; no identity may be invented from a label.

GIVEN the owner requests a standalone project WHEN provisioning it THEN create
one project named AfricMade under the verified owner account, with its own
verified project ID/number and one `com.africmade.app` Android registration.
Use the no-cost Spark plan, leave optional Analytics/AI integrations off, and
do not attach a billing account or migrate existing application services/data.
Preserve `suqpage`, its app records, IAM, credentials and existing users.

GIVEN the new Android app is registered WHEN preparing the next build THEN save
and independently reload both verified upload-signer fingerprints, download the
authentic matching client, and pin project ID/number, app ID and client hash.
Reject the old-project client, wrong app/package, mismatched file or missing
configuration. The package/scheme, existing signer and API/Auth targets stay
unchanged. Update project-bound tests rather than bypassing admission.

GIVEN hosted EAS values still name the prior project WHEN preview or production
configuration is evaluated THEN the selected build profile explicitly pins the
reviewed standalone project ID. For the local compilation, its disposable
profile also pins the reviewed absolute client-file source and public settings;
no hosted variable or credential is changed to make local configuration pass.

GIVEN a standalone Firebase client is available WHEN qualifying notifications
THEN assess the new-project FCM sender and package-specific EAS binding separately.
A public client file does not configure the private FCM sending credential.
Do not reuse the old-project credential or claim actual push delivery without
provider readback and real-device evidence. Any new private credential requires
its existing separately authorized and recoverable provider workflow.

GIVEN the configuration changes WHEN committing and building THEN run focused
negative-path, type, spec and applicable release checks, integrate through the
GitHub workflow, and bind a fresh build review to the resulting source. The
earlier exact artifact exception does not admit the changed project/source.
Project creation does not submit a Play app or start its testing clock.

GIVEN the owner requests removal of the old SuqPage Play app WHEN retiring it
THEN independently verify the MarketVision developer, app and package, inspect
Google's current deletion eligibility and any required unpublishing, and record
the scoped before-state before a write. Explain the seven-day recovery window
and later permanent loss of app data/metrics. Use only the exact app's Console
controls and keep its registration transaction ID private. Verify the resulting
state and recovery deadline. Preserve every other app and Firebase/data/signing
resource. A fresh AfricMade listing/build does not depend on deleting SuqPage;
the old app's testing history does not transfer to the new package. Provider
readback, rather than a local test, proves retirement; until then it is pending.

### Verified registration and current qualification

The independently verified owner account now has the standalone project
AfricMade, ID `africmade-de81a`, number `417974978793`, on Spark with optional
Gemini and Analytics disabled and no billing account attached. Its registered
`com.africmade.app` Android app is
`1:417974978793:android:10ff61b50f150785f04878`. Both existing upload-signer
fingerprints persisted after reload. The authentic downloaded client is 677
bytes, SHA-256
`94145cb4b33413f08e9e2658cd9b96474663d32df6a979b4cd3ededa55e7e117`.
No existing `suqpage` project or app record was changed.

The release policy pins this project, number, app ID and exact client hash.
Preview and production EAS profiles explicitly pin its public project ID to
prevent stale hosted values selecting another project. The focused Firebase
platform regression passes with synthetic clients, including old-project
rejection for the same package even when the environment selects `suqpage`,
wrong number/app ID rejection and retained file/private-material/worker guards.
Provider verification and focused evidence are mapped in
[traceability](../TRACEABILITY.md#cross-layer-requirements-and-implementation).

Local configuration/admission, actual Expo configuration and source-matched
Hermes export pass. All 78 local check stages, the web release gate and 20
disposable-provider acceptance journeys are qualified. Failed local invocations,
the observer/fallback-button harness race and PR #45's original browser failure
remain preserved; no failed execution is relabelled as passing. The web readiness
and phone-label corrections are integrated through PR #45, all required PR/main
CI passes, and the exact website artifact is published. Independent public
readback verifies the new package and existing signer alongside all three old
package associations. [Traceability E10](../TRACEABILITY.md#current-release-evidence)
owns exact source, gates and publication evidence.

The fresh exact source-bound native plan passes and its review is prepared;
the owner explicitly approved its advisory exception for one local compilation.
Traceability owns the plan, expiry and protected approval receipt. That bounded
build succeeded from source `36e6b1f`, creating one signed `com.africmade.app`
version 1 AAB and a universal APK derived from it. Independent static inspection
passes package/version, SDK 36, non-debuggable manifests, signer, new Firebase
compiled resources, Hermes/runtime bindings, finite private-material pattern
scans and compiled artwork. All 100 native libraries match the expected ABIs;
the 50 64-bit libraries pass 16-KB PT_LOAD alignment, with APK ZIP/AAB page
alignment verified. The original resource-reference parser stop is preserved; one
reviewed inspection correction passed without a second compilation.
Traceability E11 owns exact artifacts and receipts. Physical-phone, actual push
and Play behavior remain unqualified. The one-compilation approval is consumed
and permits no automatic retry, Play upload, credential creation or hosted
configuration change. The approved S179 plan remains unused and superseded.
New-project FCM sending credentials,
package-specific EAS binding, actual push delivery and Play qualification remain
unverified under this registration.

The complete 31-permission inventory includes `SYSTEM_ALERT_WINDOW` without a
maximum SDK, `READ_EXTERNAL_STORAGE`/`WRITE_EXTERNAL_STORAGE` through SDK 32,
biometric/fingerprint permissions and Install Referrer without a maximum SDK.
Static policy admits these declarations; this does not prove runtime use,
permission-denial behavior, Play policy acceptance or no data collection.
Installed-device checks and accurate Play declarations remain required.

Read-only metadata verifies that the FCM API is enabled and the exact EAS
`com.africmade.app` target has zero Android app credential records. This does not
establish dedicated sender absence or availability. A later bounded read shows
the proposed sender absent from one visible Admin SDK row, but fresh owner
identity, exhaustive scoped inventory and allocation availability remain
unverified. No private credential, IAM or EAS write occurred, and no owner
credential approval was requested. Traceability links the latest partial
readback and current proposed review; the earlier blocked check is preserved.

The owner has deleted the old SuqPage Play app after its scoped unpublishing.
Independent MarketVision Console readback verifies deletion and recovery until
November 1, 2026; no precise hour was exposed. Other apps, Firebase/data and
signing resources remain unchanged. A single fresh AfricMade creation returned
app ID `4973191750628656067`; its saved AfricMade name, `com.africmade.app`
package, Draft state and ten outstanding App content declarations are
independently verified. Fresh saved-setting readback verifies Free pricing and
App type; category is Not selected. The Create default store listing entry is
identified but its form remains unopened, with no saved default listing
qualified. It has no uploaded bundle, published release or qualifying tester
clock. [Traceability](../TRACEABILITY.md#current-release-evidence) links the
protected Play readback separately from web and native qualification.

## AfricMade successor listing preparation (draft)

The Suqpage Console history below is retained for the earlier app and does not
qualify AfricMade for a Play submission. DEP-051's current local Android bundle
uses the compatibility package `com.mirtpage.app`. The owner selected a new
`com.africmade.app` package for the next submission on 2026-10-25; the existing
bundle is not that submission artifact. Draft listing text and asset requirements
may be prepared without a Console write. Do not apply the old Suqpage or
MirtPage listings, test enrollment, or screenshots to the new app.

The next build uses S180's verified standalone registration above. S179's earlier
`com.africmade.app` registration under `suqpage` remains preserved alongside the
prior Android apps; it is no longer the selected build client. Raw downloaded
clients stay private. Neither registration qualifies a compiled artifact or
Play app/track.

GIVEN the new package is selected WHEN a native build is prepared THEN its
installed package and Android custom scheme are `com.africmade.app` and
`africmade`, while its visible name/artwork remain AfricMade and the current
`mirtpage.com` API/Auth targets, signer, accounts, data and business content stay
unchanged. It installs alongside the existing packages rather than updating them.

GIVEN the Firebase Android registration, matching downloaded client file,
package-specific app-link association or verified build target is absent WHEN a
hosted-target Android build is requested THEN admission fails closed. Never
reuse the `com.mirtpage.app` Firebase client, fabricate registration bytes or
drop notification/app-link checks to produce a bundle.

GIVEN the new package and signing certificate are inspected WHEN a first
canonical bundle is admitted THEN its own version lineage starts at versionCode
1, with actual package, certificate, manifest, privacy and alignment checks.
The prior MirtPage v6 artifact is not its predecessor. Public app links remain
unclaimed until `mirtpage.com` serves an exact new-package certificate association;
keep the old associations intact. Play signing needs its own readback later.

GIVEN a new AfricMade Play app is created WHEN its listing and tracks are
prepared THEN verify the exact developer account, app record, package, current
declarations and signing state. Do not inherit Suqpage or MirtPage tester
enrollment, release status or review claims; new-package testing starts from its
own verified opt-ins and provider state.

GIVEN a visitor sees the proposed AfricMade Play listing WHEN reading its title,
description and images THEN the name and visuals match the signed app; the copy
describes African farms, manufacturers, artisans and buying inquiries for
single items or bulk orders. It explains the shared list, separate seller Inbox
requests and optional seller-listed contact methods under FE-075. AfricMade’s
transport workflows were retired under FE-078.

GIVEN the AfricMade listing is prepared for upload WHEN checking its fields THEN
the app name is at most 30 characters, short description at most 80 and full
description at most 4,000. Screenshots come from the admitted native build and
show real supported tasks without private data. The feature graphic and icon
use the current owner-supplied minimal mark, not an earlier brand export.

GIVEN the package, Play app record, declaration answers or current screenshots
are unverified WHEN preparation finishes THEN keep the listing a local draft;
do not upload a bundle, change a Console listing, request review or claim a
closed-test result. Existing Suqpage tracks and tester state remain untouched.

Official current limits and media rules: [Play listing fields](https://support.google.com/googleplay/android-developer/answer/9859152),
[preview assets](https://support.google.com/googleplay/android-developer/answer/9866151),
and [listing practice](https://support.google.com/googleplay/android-developer/answer/13393723).

The completed Suqpage artifact exceptions below are historical. DEP-051 records
the separate, locally signed AfricMade version 6 build; it does not authorize a
Play upload. A passing selected web CI audit is not a native audit: the full
locked-workspace `npm audit --omit=dev --audit-level=moderate` remains fail-closed
before every new AAB, with a fresh exact advisory/source/artifact review and
owner approval for any one-artifact exception. Prior exceptions and the current
local build do not authorize another compilation or Play rollout.

## Problem and outcome

The owner has a verified-by-owner personal Play developer account created after
2023-11-13 and has provided a newly created Suqpage app dashboard. The selected
developer/canonical-package Admin grant and existing Play signing identity are
independently verified. Version 5 is available on internal testing; required Console
setup forms, including the completed 25-answer IARC summary, are saved/reloaded.
Actual ratings are Teen/12+ (PEGI parental guidance). S99.4 catalog policy is live
in five languages. Following the owner's explicit instruction to start closed
testing, S99.11 confirms the admitted version 5 on Alpha and submits the saved
setup/listing/release through normal controls. The missing Advertising ID form is
completed as No with actual binary/SDK/source evidence and independent reload.
Google accepts the review request and later publishes Alpha version 5; independent
reload verifies Available to selected testers. Twelve-member access/178 targeted
countries are preserved, internal version 5 remains available and production is
inactive. The historical stopped API read is not replayed or claimed resolved.
No production policy approval, physical-phone result or completed enrollment is
claimed. Complete
real-phone/OS-alert checks within closed testing before production readiness. Use the
verified store listing and Android App Bundle for internal testing followed by the required
closed test before applying for public access. Existing Expo APK distribution is
not a Google Play release and does not start the closed-test clock.

## Scope and invariants

- The owner requests agent completion of the Console forms and enables Chrome
  Apple Events on October 10. Bind browser actions to the exact SuqPage developer
  5256539403314542898 / app 4972244998230912603 and verify the signed-in Google
  account independently. Never act on Loadgistic or another app. Retain protected
  before-state and verify each saved form. Owner-selected audiences 13–15,
  16–17 and 18+ are now independently verified after Google reload.
  Current form constraints, actual app/SDK behavior and existing publication gates
  remain controlling; no declaration or Google-assigned rating may be fabricated.
- The owner-authorized initial tester list may be attached only to SuqPage's
  internal track. Retain its previous state and use only owner-supplied addresses
  and the existing inspected version-3 AAB, and verify the resulting track/link.
  An internal rollout may precede IARC completion so a real Play-enabled phone
  can be tested; it is not closed testing or public publication. Do not send
  invitations, invent opt-ins, rebuild, alter signing, or change other tracks/apps.
- Additional owner-supplied tester addresses may extend that same selected list
  after exact membership backup. Preserve existing members and selections, verify
  the saved union after provider reload, and retain addresses outside Git. Gmail
  aliases are inbox conveniences, not evidence of separate genuine testers;
  never manufacture enrollment or feedback to satisfy the closed-test requirement.
- S99.10's separately approved internal update admits only the exact inspected
  version-5 AAB under digest
  9e220cff5b4c58e780c07b3c82b6dd4254137d20d8c4d446d46a60f432ec8e46.
  Upload once through official EAS Submit as internal/draft; verify Google's
  accepted original-file hash before normal internal confirmation, then read
  back availability and the actual Google-signed APK certificate. Preserve
  Alpha's version-3 draft, other tracks, original ten members and credentials.
  The owner's subsequent two confirmed tester additions are a separate append-only
  list operation with independent twelve-member readback, not closed activation.
- Closed-test access may be prepared on this same app using its verified tester
  list and approved feedback contact. Retain the exact closed-track before-state
  and read back its settings. The owner's subsequent autonomous-preparation
  instruction permits Alpha-only country selection and an unsubmitted release
  draft containing the already admitted version 3. Use all currently offered
  country/region rows so approved testers' Play-account countries do not exclude
  them; keep production/open availability unchanged and do not sync Alpha with
  production. Retain the exact previous availability, artifact and other-track
  state, inspect normal Console confirmation, and independently verify readback.
  Initial preparation did not authorize review or rollout. The owner's subsequent
  explicit instruction to start closed testing authorizes replacing the Alpha
  draft's version 3 with the already admitted version 5, confirming that private
  release and submitting the saved SuqPage setup/listing/release for Google review.
  Reuse the exact twelve-member list and retained country settings; preserve
  internal/production/open tracks, signing, credentials and billing. Complete
  protected-phone workflows/OS alerts during the closed test and require their
  actual evidence before production readiness; never infer phone success from
  Console submission. This phase change does not authorize public release,
  invitations, fabricated enrollment, another build or replay of the stopped API read.
- Keep Suqpage / com.suqpage.app, @falmatad/suqpage and the existing live API/Auth
  target. The production build profile produces an AAB; submission defaults to
  internal draft. A profile named production does not authorize public rollout.
- No new paid build, app name/package change, key generation, provider secret,
  invitation or Google declaration is inferred from preparing local materials.
- First upload may be manual without a submission service account. Optional EAS
Submit needs an independently authorized, app-scoped Play credential; existing
  Firebase sending credentials are not reused for submission.
- Before enrolling Play App Signing, resolve whether the existing signer is
  retained or Google generates another one. An AAB upload signature is not proof
  of the signer on Play-delivered APKs. Check installed-update compatibility,
  domain association and the admitted public certificate before distribution.
- The consumed S98 exception does not admit another artifact. A fresh audit and
  remediation, or an exact new owner-approved bounded exception, is required.
- Store descriptions and screenshots describe implemented capabilities; no
  platform checkout, universal video availability, fake customer reviews, native
  notification success or completed policy compliance is claimed.
- The owner's store-presentation request permits a refreshed branded feature
  graphic, ordered phone screenshots, concise accurate captions/alt text and a
  local preview-video asset. Use the existing logo and actual version-3 native
  captures. The owner's refinement is a bold visual presentation with minimal
  promotional text: a short headline per image, no extra paragraphs or badges.
  Include supported English/Amharic listing graphics. Captions occupy
  at most 20 percent of screenshots. Focused crops may highlight actual app views
  without rearranging/replacing UI, hiding a failure or inventing a feature;
  retain original captures, exact crop coordinates and visible map attribution.
  Verify dimensions, opacity, size, provenance and absence of private data.
  Retain the currently saved seven images as the recoverable before-state.
  Saving listing media does not authorize app rollout, Google review, a new build
  or the still-blocked fresh API read. Native design acceptance remains delegated;
  inspect the actual composed previews before any normal Console save. Do not
  invent tablet/watch/TV capabilities, ratings, testimonials or checkout. A store
  preview video requires an eligible real YouTube URL; prepare the local video
  without creating a channel, uploading elsewhere or substituting a sample URL.
- The owner also requests a TikTok/Instagram coming-soon kit. Accounts do not yet
  exist, so prepare brand-consistent media, native five-language captions, bios
  and a relative posting plan without account creation or publication. Distinguish
  the live web platform from the upcoming Android app. Do not promise a date,
  public Play availability/pre-registration, unimplemented checkout, testimonials
  or transport guarantees. Follow current promotional-content disclosure/music
  rules; no ad spend, new tracking/data collection or unsolicited messages.
- S99.8 supersedes location-led promotion with organized business collections:
  customers browse named offerings/models/colors/styles or services and inquire
  about the right item; owners create and share their storefront. FE-052/FE-049
  define the shared web/native candidate and five contextual languages. Update
  Play copy/art and campaign materials without changing discovery, data or checkout
  behavior. Inspect Google's current asset-specific AI declaration and disclose
  the newly AI-composed artwork accurately. Keep declared provenance, original
  native crops and prior saved media; no claim that screenshots are fabricated or
  that a new native build/Google review is complete. Author alt descriptions, but
  claim provider application only when a supported field/readback verifies it.
- Customer/owner screens stay native; staff/admin remain web-only. Existing
  tenant authorization and normal email-code login remain unchanged. FE-064/BE-052
  add only the explicitly bound ordinary demo-owner reviewer exception.
- S99.4 resolves the catalog-policy question: the owner prohibits violent/sexual
  content and age-restricted goods, explicitly including alcohol/tobacco, removed
  when found. Publish the five-language Terms and staff moderation guidance, verify
  the existing report/removal workflow and inspect current public catalog text
  before completing remaining rating answers. No automatic video/image screening,
  universal chat moderation or guarantee of zero undiscovered violations is claimed.

## Scenarios

GIVEN the existing signed APK WHEN preparing a Play upload THEN build and inspect
an AAB rather than uploading the APK as a new Play app.

GIVEN a personal account created after 2023-11-13 WHEN applying for production
access THEN verify at least 12 testers opted into closed testing continuously for
the preceding 14 days and record actual engagement/feedback; internal testing and
sideloads do not substitute for this requirement.

GIVEN a reviewer without access to the owner's inbox WHEN testing owner workflows
THEN a reusable restricted login must reach normal demo-owner functionality;
never introduce a universal OTP, privileged role or unvalidated tenant authority.
FE-064/BE-052 implement this through server-selected, restricted password login.

GIVEN merchant content visible to visitors WHEN preparing reviewed distribution
THEN evaluate public UGC reporting/blocking and moderation requirements, privacy
and deletion fulfilment against actual behavior before declaring compliance.

GIVEN provider timeout, wrong target, unapproved signer, unexpected advisory or
missing artifact evidence WHEN a write/distribution is attempted THEN stop it,
retain safe evidence and do not retry with broader privileges.

GIVEN the inspected version-3 internal draft and owner-supplied tester addresses
WHEN preparing initial Play phone tests THEN preserve the exact artifact and
signer, save a SuqPage-specific tester list, preserve the approved store support
contact, and inspect the internal release preview before its bounded rollout. Verify
persisted tester access, version/hash and unchanged other tracks afterward.
Do not report a test enrollment, installed phone or closed-test day without
that separate evidence.

GIVEN completed setup, the owner's autonomous-preparation instruction and the
verified internal version 3 WHEN preparing Alpha availability and a saved draft
THEN target only Alpha using normal enabled Console controls, preserve the exact
existing bundle/signing identity and private tester list, and verify the saved
countries, draft status and unchanged internal/production/open tracks. Do not
send for review, activate the closed release or invent a physical-phone result.

GIVEN the owner's explicit closed-test start instruction and the verified version-5
artifact WHEN confirming Alpha and requesting Google review THEN preserve the
exact artifact, twelve-member access and other-track before-state, independently
verify Google's actual pending/available state, and record protected-phone tests
as outstanding work within closed testing. Require those results before claiming
production readiness. Do not invent Google approval or a test joining link.

GIVEN a saved Alpha draft without protected-phone evidence WHEN preparing the
remaining handoff THEN distinguish draft preparation from Google review and
active distribution, and retain the real-phone gate before production readiness. Missing
testers do not prevent draft preparation; they do prevent claiming the minimum
12 genuine continuous opt-ins or the 14-day requirement is satisfied.

GIVEN the owner's later explicit delegation of the remaining rating setup WHEN
preparing the questionnaire THEN inspect the exact SuqPage form and answer only
from implemented content and interaction capabilities. Retain before-state,
review the complete answers before submission, and verify Google's actual result;
never bypass authentication, anti-bot controls or fabricate a rating. The owner's
instruction supersedes the previously recorded manual-only repository workflow;
it does not amend IARC's external terms or supply missing factual answers.

## Quality impact

Security/privacy: all reviewer/submission/signing credentials remain outside Git,
public builds and general logs. A review account can access only its own disposable
demo business. Listing reports must not disclose reporters to the reported owner.
General guest live support stays closed; transport chat remains its separate flow.
Accessibility/localization: use the existing brand and actual Android screenshots;
native UI has five languages. Optional store translations need Console language
availability and language review. Never translate merchant content automatically.
Performance: reuse verified code and focused checks; do not repeat full gates for
documentation-only preparation. Future behavior changes require mapped regression
tests and visual approval before release gates.
Recovery: retain the existing APK, recoverable signer and compatible web release;
halt test rollout on failure and issue a verified higher-version fix when needed.

## Test plan

| Criterion | Evidence / check |
| --- | --- |
| App/package/profile contract | Existing mobile build/release safety tests; Console app identity readback |
| Listing size and asset integrity | Character limits, actual screenshot provenance and official dimensions |
| Advertising ID declaration | Actual admitted APK/AAB permission and compiled SDK/API checks plus mobile source/dependencies; normal exact-app form backup, factual answer and independent saved readback; sponsor display or push token use does not establish advertising-ID use |
| Fresh admission | Locked audit, exact exception if necessary, archive/runtime private-key scans |
| Actual AAB compatibility | Package/version/API/upload signature, bundle configuration and native 16-KB alignment |
| Play-delivered application | Actual APK signer/version, verified HTTPS links and installed update |
| Owner/visitor/staff workflows | Existing local acceptance evidence plus actual hosted phone login/media/inquiry/chat/push checks |
| Review access and UGC controls | FE-063/BE-051 and FE-064/BE-052 real local persistence/provider, negative and browser evidence; hosted and installed checks remain separate |
| Closed-test requirement | Console track, opt-ins, real tester feedback and production-access decision |
| Console setup/internal distribution | Exact bound browser/account, protected before-state and saved UI readback; actual release preview, tester-list/link and independent track/artifact checks; completed IARC under later owner delegation with exact answer/rating/readback evidence |
| Alpha country/draft preparation | Protected UI/API before-state, exact selectable-country set and normal confirmation; reload and independent API country/draft/hash comparison; other-track/metadata preservation and no review/enrollment claims |
| Store presentation | Actual native screenshot/locale provenance; existing brand; dimensions/alpha/byte limits, caption occupancy and alt-text checks; inspected preview; protected current-image backup and normal Console reload for saved assets; honest optional-video/device-support gaps |

## Rollout and rollback

Current phase: committed/tested content safety, reviewer access and deletion
operations, approved Expo upload-key connection, and verified hosted schema-63
web/API/reviewer rollout. Google verifies SuqPage/en-US and the selected support
contact. Normal Console reload now verifies revised English/Amharic text, eleven
phone screenshots, two banners and the unchanged icon; source hashes and matching
transformed Google CDN thumbnails are retained. One
free version-3 AAB is built, inspected and independently read back with its exact
hash on the completed internal track; production/open tracks remain undistributed.
Google-generated APKs retain the existing certificate. Native official test splits pass
public/update/locale/link checks. All required setup forms, including completed
IARC, and ten-address internal access are saved and verified. Alpha access/feedback
are saved. Alpha's 178 offered rows and one unsubmitted version-3 draft pass
Console reload/preview; final independent API comparison awaits exact owner
direction after automatic approval review blocks a fresh read edit. Protected
Play-installed phone, reviewed closed rollout and public gates remain.
No public store publication. Store packet/runbook:
docs/GOOGLE-PLAY-RELEASE.md, docs/GOOGLE-PLAY-CONNECTION.md and docs/play-store/. Verified historical runtime
baseline: docs/SUQPAGE-S98-RELEASE-2026-10-08.md.

Resolve admission, review access, signing and app entry before their dependent
operations. Use internal draft for first upload; verify a Play-delivered install.
Complete policy/setup requirements before the closed test, retain its opt-in and
feedback evidence, then request production access. Public publication requires
the owner-approved target/artifact and completed required checks. Rollback halts
the affected track; do not assume a downgrade or uninstall preserves sessions.

## Readiness

The hosted web/API phase and Console preparation are verified; S99.5's final
independent API comparison remains pending. The complete Play rollout
remains draft: protected Play-installed physical-device workflows/notifications
and reviewed closed/public distribution remain unresolved. Console declarations
are saved and verified; this does not constitute Google's policy approval.
The exact one-AAB exception is approved and consumed; no further artifact is
admitted by it. Hosted reviewer/content-safety web/API
rollout is now verified, with production original-record preservation. Local
implementation, delegated visual acceptance and full gates pass. Master §§15/16/17/22
would be affected by completed rollout or authentication changes. Do not mark this
spec done until those contracts and all mapped evidence exist.

## S99.5 saved Alpha preparation — October 10, 2026

The owner's autonomous instruction permits prep while tester recruitment continues.
Protected before-state confirms the exact app/account, existing bundle/hash,
completed internal version 3 and empty Alpha/open/production tracks. Normal Alpha
controls save 177 offered countries/regions plus
Rest of World; reload compares every exact row with the retained set. Publishing
overview records only Alpha's changes and Unsync from production. The library's
sole version 3 is saved in one inactive draft with English/Amharic notes; fresh
reload verifies Draft and 3 of 4 track steps. Preview has no blocking errors and
only the previously known nonblocking deobfuscation-file warning. Internal stays
Active/Available and only the SuqPage list is selected. Production is access-locked;
review submission remains disabled. Final preview confirmation/review is not done.

The initial read-only API edit is deleted successfully, then its receipt formatter
fails locally on the empty production-country response. Google's separate GET
confirms the edit is deleted; evidence and the offline reproduction are retained.
Automatic approval review nonetheless rejects a fresh final API read twice before
execution because the earlier stop requires explicit recovery direction. The
owner receives the protected exact readback plan; no workaround, provider retry
or restore is attempted. Final independent comparison remains pending, alongside
the actual protected-phone gate and reviewed closed/public rollout. Evidence:
.local/play-s99/closed-preparation/ and console-setup/s995-*.json. No new application
code, build, signing, credential, enrollment, invitation or 12/14-clock claim.

## Verified preparation evidence — October 9, 2026

- Google API verifies developer 5256539403314542898 and complete app-only Admin
  for com.suqpage.app. No global Admin or other app grant. Owner provides Console
  app 4972244998230912603 and selects marketvision.tech@gmail.com for login and
  public listing support. Google reads title SuqPage/en-US, saved English/Amharic
  text, support contact and all seven image hashes; four tracks and APK/bundle
  lists remain empty. Signing/Console-only setup remain; Google approval is not claimed.
- Expo verifies falmatad / @falmatad/suqpage, project
  bfc289fb-238e-44a3-9e0f-fec6a7c857d1. The exact owner-provided EAS Submit key is
  connected by the approved official CLI operation, digest
  353fdd27c1dc4020a5748c8f2add7f400db3d470cef16d86c59fa53522295ca2.
  Independent readback preserves FCM, canonical/legacy signers and defaults.
- FE-063/BE-051 reporting/blocking and FE-064/BE-052 reviewer login pass real local
  PostgreSQL/HTTP/Supabase tests, current-role/tenant/private-grant/stale/rate/body
  negatives and actual web/native-browser workflows. Reviewer page/product edits,
  publication and public catalog readback pass through ordinary owner APIs.
  Five-language desktop/390/320 captures pass; design decisions are delegated.
- BE-053 rehearses actual local managed Auth, application and storage erasure,
  including old-session denial, exact binding, shared media, orphan uploads,
  other-tenant preservation, plan/backup approval and atomic FK rollback. No real
  customer deletion is authorized or performed.
- Full npm run check, isolated clean-install release:web, all 11 browser acceptance
  tests, operations and mobile build contracts pass. Final privacy-only additions
  pass localization/narrative/geography and all five languages at 390/320 without
  overflow or browser errors; refreshed production artifacts remain separately
  inspected. Evidence is protected under .local/play-s99/gates/ and UI directories.
- Local schema 63 follows a protected backup and old-record preservation checks.
  Read-only hosted target checks verify suqpage.com / Netlify
  26c795eb-5560-4a88-b38d-3cc922c2a5e6 / Supabase sjeiiqxgscuqajpgddcc, schema 62,
  unused proposed reviewer email and absent server reviewer binding. No production
  DB/provider credential is persisted by these read-only checks.
- Android production JS inspection proves canonical public runtime bindings,
  absence of private reviewer/provider credentials and no braces/node-forge
  modules among 1651 compiled sources. This is not a signed AAB or phone proof.
  Official archive-only inspection verifies all 1,621 files match source ea1b452,
  with no untracked/private runtime or credential bytes and no cloud build.
  Fresh locked audit still has 20 high / zero critical findings rooted in the
  two unpatched tooling advisories. S98's single-APK exception is consumed; a
  fresh exact AAB admission remains required. Web-only audit is clean.
- Existing released APK targets API 36; all 50 native ELF libraries and ZIP pass
  static 16-KB alignment checks. Future AAB and Play-delivered device checks are
  required independently. Free Expo quota is read without starting a build.
- Six owner-supplied tester addresses are stored privately. No invitations or
  verified opt-ins; the 12-testers/14-day clock has not started. The owner will
  recruit more testers while preparation continues.

The compatible hosted API/web rollout and new reviewer provisioning/binding pass:
source ea1b452, schema 63 and production deploy 6ac98a227b9a61a7dad27116. Protected
backup/rehearsal and one owner-approved bounded retry preserve old-table hashes and
private report grants; 21 live checks include real ordinary reviewer web/native API
sessions and private starter, without customer chats, emails or notifications.
See docs/GOOGLE-PLAY-RELEASE.md for the incident/readback and exact release evidence.
Exact AAB admission/build, existing-key Play enrollment/upload, Console policy forms
and the actual closed track remain pending. The existing APK remains S98;
local/native archive checks do not replace it. The hosted API has been updated as
recorded above. Never mark DEP-044 done merely because the local feature specs pass.

On October 10, the owner selects existing Java-keystore export and supplies
Google's public encryption key. Its RSA-3072 format, recoverable existing keystore
hash and pinned certificate are verified. Official Google PEPK exits 0 using
bounded private-terminal input with password echo disabled; passwords never enter
argv/logs. The protected ZIP contains only encrypted key bytes and the matching
public certificate, passes integrity/permissions/privacy checks, and leaves the
original source unchanged. Receipt: .local/play-s99/signing/export-verified.json;
ZIP SHA-256 82d3ff08974ceced09e55a965c650bcd5232a5b4f3d3bc1160ffaaaf4d2b4dfb.
No key generation, provider write, enrollment or new AAB is performed. Exact
owner Console upload, independent Google certificate and delivered-device proof
remain distinct gates. Existing signing invariants and draft status remain.

## Verified internal draft and native test evidence — October 10, 2026

Owner approval binds one free AAB to digest
b97dc5dc89b4aa1c8a97ec04dc01d7dbb5f018e69be5269363c1f16f667d7a38.
Fresh exact lock/source/archive/target/quota gates pass with the same 20 high
unpatched build-tool findings, absent from compiled runtime. Build
641cb96a-3296-409b-b7ae-eabb28bc11fa is FINISHED, source ea1b452, version 3,
cost zero. The exception is consumed; later artifacts need fresh admission.

AAB SHA-256 7192acc4b921a1b972a1a18608a376039694b5d27456a75a2174e7bfb524be91:
actual nondebug/API-36/pinned signature, private-byte exclusion, bundletool validity,
16-KB bundle config and all 50 native ELF libraries pass. EAS submission
1c29e427-ef90-4119-bca1-1756607fc9a2 is FINISHED. Independent Google readback
confirms exact version/hash in internal draft, other tracks empty and store text/
contact unchanged; owned read edits are deleted. Actual Google universal APK
signature/package/version/debug and 16-KB ZIP alignment match the retained signer
and previous canonical version 2.

The protected APK requires Play Store, absent in our Google-APIs emulator. Four
Google-signed official test splits, selected from its unprotected test metadata,
pass per-file hashes/signatures and isolated update/data retention. Twelve public
states, five languages, canonical HTTPS links and no native crash/metrics/text
errors pass. No account/chat/inquiry is submitted. Only temporary emulator 5576
closes; original AVD data/5580 are preserved. Production protection is unchanged.
This is genuine native test-split evidence, not protected physical-phone/alerts
or full authenticated phone workflow proof.

Receipts: .local/play-s99/aab-inspection.json, aab-exception-consumed.json,
play-upload-verification/, google-test-splits/, native-public-verified.json and
android-device/. Six tester addresses/import CSV stay private; no actual opt-ins
or invitations. Console forms, protected-phone tests, reviewed closed distribution,
12 real testers continuously for 14 days and production access remain. Status
stays draft; do not reuse completed signing/upload steps or claim public approval.

## Verified Console setup and internal rollout — October 10, 2026

Owner-enabled Chrome actions verify the exact SuqPage app and signed-in
marketvision.tech@gmail.com before each action. Protected before-state and fresh
Google readback prove restricted reviewer access with separate credentials and
443-character notes; Ads Yes; government No; no financial/health features;
Shopping and unchanged contact/type/marketing settings; and audiences 13–15,
16–17 and 18+, with no younger group. Privacy/listing tasks remain saved.

Data safety uses Google's current 782-row export. All 15 selected data types,
collection/sharing purposes and optionality match a fresh, expanded saved-form
readback. Account creation is email/other authentication, data travels over HTTPS,
and the full-account deletion URL is retained. No separate partial-data deletion,
automatic 90-day deletion or unavailable Families/security certification is
claimed. Firebase automatic installation IDs, support PDFs, controlled video
players and necessary transport-contact sharing are included. Raw CSV readback
is not claimed; official expanded UI verification is retained. This is a saved
declaration, not Google's policy approval or a new application data flow.

Dashboard independently verifies 10 of 11 setup tasks complete. IARC's terms
restrict automated access, so its terms/questionnaire remain for the owner;
no automated answers, agreement or rating is submitted. Readiness for the completed
form/internal operations is satisfied; the complete rollout spec stays draft.

Only the new SuqPage initial testers list is attached to the internal track.
Provider reload and dialog comparison verify all six supplied addresses; the
existing other-app list is neither edited nor selected. No separate feedback field
is offered on this screen; the approved store support contact stays unchanged.
The reviewed preview contains only version 3 and a nonblocking missing
crash-deobfuscation-file warning. One confirmed internal rollout produces Active /
Available to internal testers. Independent Google API readback proves completed
version 3, exact unchanged AAB hash, unchanged listings/contact and other tracks;
only owned read edits are deleted. No rebuild, signer or protection change.

Actual join link: https://play.google.com/apps/internaltest/4701297357173307496.
Google shows the temporary unreviewed package name until setup/review completes.
No invitation, enrollment or physical-phone result is invented. Closed opt-ins
remain zero; internal testers must leave internal testing before joining the later
closed test. Protected-phone workflows/alerts, manual IARC, reviewed closed rollout,
12 real testers for 14 continuous days and production access remain separate.

Protected receipts: .local/play-s99/console-setup/ per-form verified JSON,
data-safety-verified.json, internal-testers-membership-verified.json,
internal-api-after/verified.json, internal-distribution-link.json and
console-setup-final-verified.json. No private credentials, tester addresses,
raw CSVs or browser snapshots belong in Git.

## Additional tester access and incomplete rating — October 10, 2026

S99.3 preserves the protected six-member list/source before adding four exact
owner-supplied addresses. Normal CSV import and final provider confirmation save
the ten-address union. A fresh Google reload and edit-dialog comparison verify
every address, the original six, unchanged list name/selection and active internal
join link. No aliases, invitations or actual enrollment are manufactured.

On the same app's existing Alpha track, only that list and the approved feedback
email are saved. Provider reload proves both settings and the other-app list remains
unselected. Alpha stays inactive with no release and no join link; countries remain
unselected. Internal publication/signing/artifact and other applications are untouched.

The owner's later explicit instruction supersedes the repository's initial
manual-only rating workflow. Normal identity-bound Console controls complete the
consumer-store category/contact and terms step without changing external terms or
bypassing security controls. The prepared incomplete questionnaire honestly
declares merchant content, online listings, native interaction and report/block
capabilities; dedicated chat moderation and friends-only settings are absent.

Automatic approval review rejects a proposed online-violence No before execution:
the sample catalog does not establish what seller-created material the platform
permits. No workaround executes that answer. The owner is asked to establish
actual catalog-content rules; policy-sensitive draft answers remain provisional.
Google saves the incomplete draft; fresh reload verifies eight factual feature
answers, the rejected question still unanswered, Next disabled and no submitted
rating. Dashboard remains 10/11 with zero closed-test opt-ins. This is preparation,
not a completed rating, policy decision or closed-test clock.

Protected evidence: .local/play-s99/console-setup/tester-expansion-membership-verified.json,
tester-expansion-reloaded-track-verified.json, closed-alpha-access-verified.json,
closed-alpha-empty-after-access.json, rating-incomplete-draft-verified.json and
ten-testers-final-verified.json. Instructions, the exact ten-address source/backup
and closed-test handoff stay private under .local/play-s99/testers-oct10/.
Final rating, actual test countries, protected-phone results, reviewed closed release,
12 genuine testers continuously for 14 days and production access remain pending.

## S99.4 verified policy and rating — October 10, 2026

Owner-approved violent/sexual/age-restricted-goods prohibition (including alcohol
and tobacco, removed when found) is live in five-language Terms. Source de68832 /
Netlify 6aca91cb2f49de22d3839199 passes full check, clean isolated web release, all
11 acceptance workflows, actual packaged Linux handler/Sharp/worker, privacy
exclusion and 12 live read-only compatibility checks. Five live phone Terms states
pass; existing Android's hosted link works without another build. Schema, signer,
Android version 3 and provider configuration are unchanged; no customer listing,
chat, email or notification is created. Previous deploy/archives remain recoverable.

Identity-bound Console retains the full 25-answer preview and calculated regional
summary, saves it and independently reloads IARC Completed/Submitted. ESRB is Teen;
generic, USK, Brazil, Russia and South Korea are 12+; PEGI is parental guidance.
Possible minor/moderate seller language is disclosed. No universal chat moderation
or current-user-location broadcasting is invented; public saved storefront
coordinates are separately disclosed. The certificate ID is unassigned. The owner
approved the policy, not a guarantee against undiscovered/future rule violations.

Dashboard removes incomplete app setup and unlocks closed-track countries/release
creation, with zero closed opt-ins. Publishing overview retains saved declarations,
listing and Alpha access, but Send app for review is disabled until remaining track
steps are complete. No review submission/approval, closed/public release or real
phone is claimed. Actual phone workflows/system notifications, countries/release
and real 12-testers/14-day closed test remain required. Existing tooling exception
is consumed; no new artifact is admitted. Protected final-verified.json and
production-live-verified.json under .local/play-s99/catalog-policy/ plus
console-setup/s994-*.json record evidence and resolved rejected proposals without
a bypass. Tester identities, raw screenshots/logs and credentials stay outside Git.

## S99.6–S99.8 verified presentation — October 11, 2026

The collection-led English/Amharic listing drafts are saved using normal
identity-bound controls. Independent locale reload matches exact descriptions and
image names; thirteen new compositions match Google's served thumbnails after
resize/transcode. The icon and empty video URL remain unchanged. Actual v3 source
captures and one unchanged visible v2 showroom fold, hashes, RGB dimensions and
15.625% caption area are recorded. New compositions carry accurate AI-content
declarations. Authored alt descriptions are retained locally; no supported
Console alt-entry control was exposed. No provider-alt application is claimed.
Final Publishing overview read verifies SuqPage, disabled Send app for review and
no review action. It does not establish review approval or closed availability.

Five-language campaign copy, twenty posters, five social videos, two optional
Google videos and a profile icon are prepared. All seven H.264 videos pass full
decode. The curated 54-file launch ZIP passes CRC and excludes private records.
Actual source UI stays intact; some localized posters use English device UI.
The owner will create official social accounts; no eligible YouTube URL exists.
Use original/commercially cleared audio and separate appropriate own-brand/AI
disclosures. No campaign is published or scheduled, no ad spend or tracking added.

Evidence: .local/play-s99/console-setup/s998-final-two-locale-console-read.json,
s998-final-publishing-state.json, store-presentation/collection-v2/provider-readback/
and launch-kit-v3/. Durable claim contracts: docs/play-store/{listing,presentation}.json,
docs/marketing/{coming-soon-copy,campaign-plan}.json; automated checks:
scripts/test-launch-materials.mjs. App copy follows FE-052/FE-049 and remains local
pending visual/full/release gates. Preserve S99.5's exact pending API-read direction,
protected-phone/system alerts, reviewed closed activation and genuine tester gates.
DEP-044 remains draft; no new artifact exception, Google review or opt-in is inferred.

S99.10 supersedes the earlier collection slogans with the owner-accepted nearby
business/social-product, organized-store and direct-contact narrative. Rebuild
local store/social artwork from retained authentic screens and new native captions;
preserve old manifests and saved Console state. New English/Amharic listing drafts
may be saved under existing scoped store-presentation delegation after focused
asset validation; verify normal reload/CDN transformations and accurate provenance
declarations. App layout acceptance/full gates, new Android admission, protected
phone/alerts, final API direction and reviewed rollout remain separate.

S99.10 verified source/store evidence, October 12: owner visual approval precedes
the complete passing check, clean isolated release:web, 11/11 production-mode
local acceptance workflows, operations, mobile build contracts and Android Hermes
export. Actual packaged Linux handler/Sharp and scheduled worker pass; the worker
uses an empty isolated PostgreSQL fixture and sends no provider requests. The
web audit is clean. Native audit remains failed (20 high, two tooling roots, zero
critical); both roots are absent from all 1,651 compiled runtime modules. The
previous one-AAB waiver is consumed; another build needs exact renewed admission.

Fresh independent normal Console reload verifies exact English/Amharic listing
drafts, ordered assets and seven unchanged phone-image references plus shared
icon. Only six graphics change; all six transformed Google CDN images visually
match source. Thirteen composite AI labels persist, the original icon remains
unlabelled, and Publishing overview still has a disabled Send app for review.
No Google review, closed activation, opt-in, physical-device or campaign publication
is inferred. Source/receipt evidence: .local/play-s99/narrative-s9910/source-gates.json,
console-setup/s9910-final-two-locale-console-read.json and
store-presentation/proximity-v1/provider-readback/verification.json.

S99.10 updated Android artifact — October 12 (October 13 UTC): one owner-approved
production AAB from source 3cfa577 is completed locally with official EAS after
independent confirmation that cloud Free quota rejection created no job/artifact.
Actual file `.local/play-s99/narrative-s9910/suqpage-play-v5.aab` is 93,109,626 bytes,
SHA-256 45dea3bec99e715cd652531785524838300eef902d9461aa551a06c43c745e7c,
package com.suqpage.app/version 5, target API 36, nondebuggable. Java cryptographic
verification retains existing certificate 0630C56F88DF874FD27296D1AA0848A68FC8345F702FE6802EDD8255B7211183;
strict self-signed-chain exit 4 is allowed only after pinned certificate, validity,
verified signature and no unsigned entries pass. Bundletool validation, requested
16-KB ZIP alignment and all fifty 64-bit native ELF load alignments pass. All
1,499 archive files pass privacy/credential scans; production API/Auth bindings,
canonical HTTPS auto-verify and actual Firebase project/sender/client resources
match. The actual Hermes bundle contains the accepted heading in all five
languages and the new About/supporting copy. Public EAS signing, legacy and FCM
metadata before/after remain identical; the private working directory is cleaned
by SDK. No payment, new key, Google submission or Play-delivered phone is claimed.

The bounded exception 4e4b9640bb318a28f147ade33694d78b7ab1f038e3b23888fbad8167bd728383
is now consumed by this one artifact. The native audit remains failed, not clean;
future artifacts need renewed admission. Google internal/Alpha version 3 and the
Expo-distributed APK version 2 remain unchanged. New Play upload/activation,
protected-phone workflows/OS alerts, S99.5 API direction and genuine 12-testers/
14-day closed distribution remain separate. Evidence:
.local/play-s99/narrative-s9910/{local-build-exit,aab-inspection,verified-artifact,
aab-exception-consumed}.json. There is no managed cloud build ID for this local
artifact. Only SuqPage is managed; no other app is changed or Git history pushed.


S99.10 internal rollout and tester expansion, October 12 (October 13 UTC): separate
owner-approved digest 9e220cff5b4c58e780c07b3c82b6dd4254137d20d8c4d446d46a60f432ec8e46
precedes one exact-file EAS submission 590a091f-e851-4a93-a161-68c5a24917d9,
terminal FINISHED. Independent normal Console original-file hash matches the
admitted AAB; actual Google-signed APK verifies com.suqpage.app/version 5,
existing certificate and Google source stamp. Fresh reload verifies internal
release 2 Available, original ten members and Alpha version 3 Draft. Subsequent
owner-requested append-only expansion independently verifies the exact twelve
members after reload and unchanged internal/Alpha list selection/178 countries.
Expo submission/signing/FCM/legacy metadata before/after matches. No other app,
closed/public rollout, Google app review, emails or billing changes occur.
Operational contract/proof: docs/GOOGLE-PLAY-RELEASE.md, S99.10 internal update;
private evidence .local/play-s99/narrative-s9910/{play-v5-internal-complete,
google-v5-artifact-verified,google-v5-signed-apk-verified,twelve-testers-complete}.json
and console-setup/v5-* / twelve-* reloads. Prior source/full release gates persist
for unchanged 3cfa577; protected phone/OS alerts, outstanding S99.5 API direction,
actual twelve-testers/fourteen-day closed enrollment and reviewed rollout remain.
DEP-044 stays draft; the consumed tooling waiver does not admit another build.


S99.11 verification, October 12 (October 13 UTC): the owner explicitly requests
closed-test start. Normal exact-app/account controls replace only Alpha's version-3
draft bundle with the already-inspected Google version 5, preserving name/notes,
all 178 country rows and twelve-member access/feedback. The newly required
Advertising ID declaration is No, grounded in actual manifests, seven DEX files
and mobile source/dependencies, then saved and reloaded. The enabled sixteen-change
submission/final confirmation are accepted; fresh overview/track/Dashboard reads
show In review, internal 5 Available, production Inactive and zero opt-ins. Actual
joining URLs come from Google's visible controls; availability/approval are not
claimed. Real-phone/OS-alert work is within closed testing and required before
production readiness. No other app, new artifact, credential/billing change,
invitation or old stopped API edit is touched. Evidence and current instructions:
docs/GOOGLE-PLAY-RELEASE.md S99.11 and private
.local/play-s99/closed-v5-start/{review-submission-verified,
closed-submission-complete,advertising-id-declaration-verified}.json,
console-setup/closed-v5-* comparison/reload receipts. Genuine enrollment/fourteen
days, Google approval and public production access remain external gates.


S99.11 later publication confirmation, October 12 (October 13 UTC): after the
2bc089e review-submission record, Google publishes private Alpha release 1/version
5. Independent reload verifies Available to selected testers; release overview
confirms Available to testers on Google Play and internal 5 Available. Exact
selected twelve-member access/feedback and actual joining URLs remain verified;
Dashboard shows production Inactive and zero closed opt-ins. Earlier pending
review receipts stay immutable. Publication does not establish phone/OS-alert
success, completed fourteen-day enrollment, production access or general public
policy approval. Evidence: .local/play-s99/closed-v5-start/publication-verified.json
and console-setup/closed-v5-published-* plus publication-overview-verified.json.
DEP-044 remains draft for those external testing/public gates; no build, credential,
other app, invitation or extra provider mutation occurs.


December12 local qualification: all82 manifest quality stages have passing
receipts, including all523 UI regression tests. The fresh production-mode
Google Chrome suite passes all33 journeys without skips or retries. Mobile
types, rendering/build/dependency/link/media checks and Android Hermes export
pass. Changed active-language states and saved outcomes were inspected. Five
current genuine Android listing frames are source-bound and visually checked;
publication and signed-build/native-coverage limits are recorded in
[Traceability](../TRACEABILITY.md). No deployment or provider publication.
