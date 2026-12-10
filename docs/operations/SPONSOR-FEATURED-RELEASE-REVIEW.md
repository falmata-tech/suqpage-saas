# Sponsor and Featured release review

The owner admitted the combined branch for live web, Android internal testing
and closed Alpha testing on December 7, 2026. Both testing tracks use the existing
12-person AfricMade list. Public Android rollout remains outside this release.

The audit traced FE-024, FE-033, FE-053, FE-082 and BE-029 through administrator
actions, transaction/audit writes, public caches, web Featured and the mobile API
and Expo screen. Four reproduced defects were repaired:

- Sponsor and discovery saves now expire the separately tagged public sponsor
  cache after a successful commit; failed writes leave caches intact.
- Schedule and external advertiser rows reserve space for actions, including long
  business names and narrow translated layouts.
- Mobile showroom sponsor cards use the existing safe in-app route parser and
  return to Featured with Back. External advertisers retain website/phone handoff.
- Featured lineup and audit writes share one transaction. A real disposable
  PostgreSQL audit fault reproduced the former partial save. The repair preserves
  the previous stored lineup and selected form inputs, then successfully retries.

All 82 quality stages and all 33 production-browser journeys pass without skips
on final runtime digest `ce1601b6f2a9c25dc3ce`; 515 shared UI tests and mobile
types pass. The actual administrator browser job has passed the database fault/rollback/retry,
Manual save/reload and Automatic restore, advertiser image upload, saved fields,
public destination and warmed-pool deactivation. Focused action regressions pass
all 11 cases. The isolated production build, trace/privacy and release integration
gates pass; the locked production dependency audit reports zero vulnerabilities.

The layout and carousel evidence remains applicable to unchanged UI inputs:

- Forty-eight installed-Chrome states: schedule, lineup editor, advertiser editor
  and public Featured at 1440, 390 and 320 pixels in English, Amharic, Afaan Oromo
  and Somali. Overflow and business-name/action intersections checked;
  representative screenshots inspected. Agent visual checkpoint: pass.
- Eight real Expo preview states at 390 and 320 pixels across all active locales,
  including current public sponsors and next/previous interaction. The actual
  sponsor card opens its native route and returns with Back, without opening
  another browser window or an error dialog. Visual checkpoint: pass.
- Actual local sponsor activation/order/public reload/deactivation and manual
  lineup/public anonymous API/web slot-order readbacks. Original local sponsor
  state, Automatic mode and participants restored; no hosted records mutated.
- Real mobile API: at most four program slots and five unique sponsors, future
  participant identities hidden, sponsor pool independent of date. Controlled
  installed-Chrome checks cover equal six-second turns, hover/focus, pause,
  background/offscreen, reduced motion and zero/one/changed sponsor pools.
- Actual carousel-source regression exercises Android/web internal routing and
  external website/phone destinations. The Android driver checks exact sponsor
  identity, foreground package and system Back; its recording-port tests reject
  an external browser handoff. Final current-head Android execution and persisted inquiry readback pass.

Retained failed traces exposed harness readiness assumptions: early role redirects,
hidden streamed copies, an eager carousel count and unnecessary extra sign-ins.
Checks now wait for the visible authenticated workspace and expected first card,
reuse the administrator session and retain persistence/public assertions. A first
fault probe needed its alert scoped to the editor to exclude Next's announcer;
the corrected probe reproduced the actual partial commit before the repair.
A sandbox-denied final attempt stopped before application tests and was rerun
with access to the disposable local backend. Failures remain in private evidence.

## Delivery readback — December 7, 2026

[PR #150](https://github.com/falmata-tech/suqpage-saas/pull/150) merged through
protected main as `d33dc12bcbbe93fb31622eb75a15f52a5c51f4c9`. All five quality
jobs and Android QA passed on both the final review head and merged main
([main quality](https://github.com/falmata-tech/suqpage-saas/actions/runs/47916853665),
[main Android](https://github.com/falmata-tech/suqpage-saas/actions/runs/47916853317)).
The final Android job verified sponsor routing/Back, the persisted inquiry and
unchanged unrelated businesses, with no fatal exception. The initial quality
browser job stopped during disposable backend startup; its failed-only retry
passed on the same source. Earlier native harness failures are retained below.

Automatic Netlify deployment `6b171d1f03e288ddbdaf8fdb` is published from that
exact main commit. Live health/source identity, public routes, guest boundaries,
Featured API privacy, optimized images and all eight CSS assets passed readback.
Actual Chrome Featured, Login and Android beta pages passed nine desktop/phone
states at 1440/390/320 pixels, carousel controls and anonymous admin redirection.
Four functions are registered, including the scheduled attention and demo workers;
no worker was manually invoked. No migration, production reseed or Auth/SMTP
configuration change was required. The retired Vercel Git connection stays off.

One local production compilation from `94cea1cc` produced version 7. Only seven
verification/documentation files differ from the final review head; production
inputs are identical. The signed AAB SHA-256 is
`c931fa661bdca5ccbb9ac688c6dfcb7034dfe78ef49e741cdfa603b9e300d2bc`.
Independent inspection passed package, pinned signer, SDK36, production API/Auth,
Firebase binding, app links, four ABIs and 16 KB alignment. APK admission against
version 6 passed with the pinned SDK36 tools. No EAS cloud build was used; the
verified Expo remote Android counter is now 7.

Google accepted the artifact once. Version 7 is **available to internal testers**;
the same artifact is submitted to **closed Alpha, in Google review**, at 100%
rollout in the existing two countries. Both tracks persist only the existing
12-person AfricMade list. No membership or invitation changes were made. Managed
publishing remains off, so Alpha publication follows approval. Public Android
production and open testing remain untouched. Google's generic mapping warning
is nonblocking: R8 is disabled for this build, so there is no mapping to upload.

- Internal: https://play.google.com/apps/internaltest/4701421255935951831
- Closed Alpha: https://play.google.com/apps/testing/com.africmade.app

This documentation readback is retained locally for the next code batch; it does
not trigger a separate deployment. Provider receipts and artifacts stay private.

Internal opt-in prevents receiving closed tests until that tester leaves internal
testing. Membership does not establish enrollment or start Google's testing
period. Actual participation and Google's review/testing-period gates remain
external. Expo/static checks do not prove Android OS behavior or push delivery;
physical-device testing remains deferred by the owner.

## Android foreground diagnostic correction

The first current-head Android run failed its new foreground assertion. Its
screenshot and hierarchy show the showroom inside `com.africmade.qa`, with no
recorded crash. A short owned read-only local API35 emulator session confirmed
that `dumpsys window windows` omits `mCurrentFocus`, while the display subsection
contains it. The emulator was closed after this check. The driver now queries
`dumpsys window displays`; the regression models both actual subsection shapes
and still rejects Chrome foreground even when an app window remains listed.
The corrected regression fails against the old query before the repair.

The five required CI jobs passed on `94cea1cc`; subsequent Android retries
changed only verification/documentation inputs. Production app inputs are unchanged.
The one local unsigned production version7 build succeeded in 14m59s on that
commit, then passed package, SDK, app-link, production runtime and private-material
inspection. That same bundle was retained through signing and delivery after the corrected
current-head gates passed; no native rebuild or EAS build was needed for this
driver correction. The initial Android evidence and a
sandbox-denied focused-browser attempt remain retained privately.

The next Android run passed sponsor open/Back, search, product details, showroom
verification/story, local moderation, the live catalog update and inquiry receipt.
It stopped only at its final Login check, which still expected the retired sign-in
sentence. The actual screenshot shows the new producer entry screen. Its labels
now check showroom sign-in, producer/owner purpose and account-free buyer browsing.
A regression executes every literal Login assertion from the Android driver
against the actual rendered Account component; it reproduces the old mismatch
before correction. Representative native sponsor return, showroom, receipt and
producer entry screenshots were inspected: visual checkpoint passes. Auth/push
are still outside the isolated QA profile. All 10 affected native Account/resource cases, the inquiry/driver gate, types and
spec validation pass after the correction. The final full native run passed independent database readback. Production
inputs and the retained bundle stayed unchanged through qualification and delivery.
