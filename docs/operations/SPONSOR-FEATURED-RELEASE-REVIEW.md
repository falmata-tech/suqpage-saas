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
  an external browser handoff. Actual current-head Android execution is pending.

Retained failed traces exposed harness readiness assumptions: early role redirects,
hidden streamed copies, an eager carousel count and unnecessary extra sign-ins.
Checks now wait for the visible authenticated workspace and expected first card,
reuse the administrator session and retain persistence/public assertions. A first
fault probe needed its alert scoped to the editor to exclude Next's announcer;
the corrected probe reproduced the actual partial commit before the repair.
A sandbox-denied final attempt stopped before application tests and was rerun
with access to the disposable local backend. Failures remain in private evidence.

Delivery qualification is separate from these local outcomes. Version 7 is the
next configured candidate; fresh Console inventory contained versions 4–6, with
6 available on Alpha. Preserve signer, Firebase and production API/Auth targets.
Build one qualified artifact and reuse it on both tracks. The internal track's
previously empty tester selection is now saved and verified after reload as the
same AfricMade list selected on Alpha; membership and invitations are unchanged.
At source freeze, protected CI/merge, Netlify readback, exact binary inspection
and both Play release readbacks remain pending; the release PR records delivery.
No schema migration or production reseed is required.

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

The five required CI jobs passed on `94cea1cc`; Android is being retried with
only verification/documentation changes. Production app inputs are unchanged.
The one local unsigned production version7 build succeeded in 14m59s on that
commit, then passed package, SDK, app-link, production runtime and private-material
inspection. Preserve that bundle; no native rebuild or EAS build is needed for
this driver correction. Signing, final Android visual review and delivery remain
pending the corrected current-head gates. The initial Android evidence and a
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
spec validation pass after the correction. Independent Android database readback
still awaits the final full native run. Production inputs and the existing
unsigned bundle remain unchanged; the corrected final current-head gates remain
required before delivery.
