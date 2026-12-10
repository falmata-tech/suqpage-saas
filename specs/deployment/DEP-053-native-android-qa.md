---
id: DEP-053
title: Isolated native Android development testing
status: done
related: [FE-079, DEP-042, DEP-044, FE-053, ADR-0033]
owners: [operations, frontend, security]
last_updated: 2026-12-10
change_level: L3
---

# DEP-053 — Isolated native Android development testing

## Problem and outcome

Expo browser checks do not exercise Android layout, native navigation, MapLibre,
keyboard or OS Back. Run the actual React Native app in a hardware-accelerated
Android emulator on a standard GitHub-hosted Linux VM and inspect source-bound
screenshots, accessibility hierarchy, interactions, crashes and persisted results.
The public repository uses standard runners; no new paid service is provisioned.

## Scope and invariants

- A development-only QA derivation has package `com.africmade.qa`, visible name
  `AfricMade QA`, slug/scheme `africmade-qa`, no verified public app links, EAS
  binding, Firebase client, hosted Auth or production signing material. It cannot
  replace an installed production app. Existing release policy stays unchanged.
- Explicit `AFRICMADE_NATIVE_QA=1` is accepted only with the development profile,
  API `http://10.0.2.2:3000`, synthetic native map flag `1`, absent Auth settings
  and absent EAS worker/build profile, Firebase file or mobile data target.
  Malformed flags, release/hosted contexts and mixed production inputs fail closed.
- Build only Gradle `assembleDebug` for x86_64. Install only after independent
  APK package/debuggable inspection. No EAS/Play submission or release signer.
  Development tooling findings remain reported; a QA run cannot admit a release.
- The backend runs ordinary Next API/domain/PostgreSQL code in a disposable,
  randomly named local CI schema seeded with synthetic demo data. Local-only
  target checks precede seed/start/verification. No production secrets, account
  credentials, notifications, external messages or public map-tile requests.
- Android loads the actual app from a local Metro server. This is a native
  development build, not Expo Go, a WebView or an Expo web preview.
- Verify the ordinary local API before compilation. Cache only the separate
  debuggable QA APK and its digest/source/native-input identity using an exact
  native configuration/dependency/asset/workflow key. Always inspect package,
  debuggability and digest before reuse. Current JavaScript loads from fresh
  Metro; report native compiled source and JavaScript source separately. No
  restore-prefix fallback, production credentials or cache-limit expansion.
- The initial bounded English smoke covers Market map/list switching, a real
  product and already-open scenario update, native Back, inquiry selection/form/keyboard, local Inbox submission,
  authoritative saved inquiry, About and Login entry. Use actual native nodes
  and their observed bounds; record unmet cases as failures, never mock success.
- Save screenshots and sanitized UI/run evidence on success and failure, bind
  source commit, APK digest, Android/API/ABI, backend fixture and scenario results.
  Keep raw server/Metro/device logs and disposable credentials out of public
  artifacts. Retain public synthetic screenshots and reports seven days.
- Run on relevant PRs and main changes plus manual dispatch, with read-only
  repository permission, bounded job/test time and no production environment.
  Preserve the five existing required quality gates; emulator evidence is a
  separate check until it is qualified. Cancel superseded runs of the same ref.

## Scenarios

GIVEN the observed native inquiry-list dock overlaps another control's center
WHEN the Android driver intends to tap that underlying control
THEN reject the covered coordinates and scroll until an uncovered target is
observed. Do not tap a different action or accept a successful page load as the
expected transition. The dock itself remains tappable when explicitly requested.
GIVEN coverage never clears THEN fail within the existing deadline and retain
failure evidence. Bare and package-qualified native test IDs behave identically.
This changes only the test driver; public layout, native dependency/ABI inputs,
release artifacts and application behavior stay unchanged. Verify controlled
geometry regressions and actual emulator report-sheet/inquiry outcomes. A CI-only
repair retains all required GitHub checks but does not require another Netlify or
signed Android build; any Netlify-only skip must identify unchanged app inputs.

GIVEN the producer sign-in screen changes WHEN qualifying the Android driver
THEN run its Login text assertions against the actual rendered Account screen
locally before CI. Check the producer/owner purpose and account-free buyer
browsing without restoring retired copy merely to satisfy an older test.

GIVEN a native sponsor opens its showroom WHEN checking Android foreground focus
THEN query the display diagnostics that contain `mCurrentFocus` on API 35, not
the windows subsection that omits it. An external browser in foreground fails
even if the app still has a listed window. Qualify this diagnostic format on
actual Android and preserve failed screenshots before retrying the driver.

GIVEN root verification commands change WHEN the Android workflow computes its
cache key THEN the same native build inputs select the same debug APK, and the
current source still runs through Metro on the emulator. GIVEN a dependency,
asset, patch, build or install lifecycle command changes THEN the previous APK
cannot satisfy the new key. Artifact package and digest checks apply on both
hits and misses.

GIVEN a change to the saved-inquiry journey WHEN preparing a push THEN exercise the Android driver’s named controls against the current inquiry screen locally, including disabled submission, recipient and product, and the named receipt. A retired control must fail this check before remote CI. The emulator still checks Android accessibility, navigation and database persistence.

GIVEN a QA build and disposable backend WHEN native controls navigate and submit
an inquiry THEN the expected Android screens and saved tenant-bound record agree
with the public API, and another business receives no inquiry.

GIVEN production, hosted Auth, signing/Firebase inputs or a wrong API/fixture flag
WHEN QA configuration is requested THEN resolution refuses the mixed inputs before
prebuild. GIVEN ordinary profiles THEN their current release identities and
admission checks remain unchanged.

GIVEN a crash, missing native control, backend failure or test timeout WHEN the
workflow ends THEN the job fails and retains the last safe screenshot/hierarchy
and explicit failed step. A passed browser test cannot substitute for that result.

GIVEN an Android or React Native fatal error during the smoke WHEN the QA job
fails THEN its public evidence records a bounded set of exception class names,
stack method identifiers and the failing process category. It excludes raw
device logs, error messages, runtime data and credentials. The full log remains
only in the protected runner workspace for that job.

## Test plan

| Criterion | Level | Evidence |
|---|---|---|
| QA isolation and mixed-context refusal | configuration | `scripts/test-native-qa-config.cjs`, existing mobile build/release safety tests |
| Actual install/navigation/keyboard/Back | native UI | `scripts/native-qa-ui.py`, Android workflow screenshots/hierarchies |
| Ordinary API persistence and tenant boundary | integration | `scripts/native-qa-backend.ts`, `scripts/native-qa-verify.ts` |
| Normal scenario writes reach an open Android screen | native/integration | `scripts/native-qa-demo.ts`, driver screenshots and public readback (FE-079) |
| Repeatable bounded runner and safe artifacts | operations | workflow/script checks, first native workflow run |
| Verification-only manifest edits reuse the client; changed build inputs invalidate it | operations | `scripts/test-native-qa-cache.cjs`, workflow cache receipt |
| Bounded fatal-error classification without log disclosure | operations | `scripts/test-native-qa-ui.py` synthetic log cases, failed-run artifact review |

## Evidence:

Native run43529393814 and source-matched quality run43529393782 pass. The actual
Android smoke completes ten screen states and independently verifies one saved
tenant/product inquiry with other businesses unchanged. Screenshots were inspected
for the scoped English visual pass. Exact source, APK/cache identities, prior
failures and remaining coverage are recorded in
[S195 traceability](../TRACEABILITY.md#s195-native-android-qa--initial-smoke-qualified).

S191's compatible native-tooling refresh passes this separate QA workflow at
its PR head and again after protected integration to main. The inspected main
receipt has all 11 actual UI states, one persisted inquiry, unchanged other
businesses and no fatal exception. An earlier run stopped after product search
with an unclassified fatal exception; the current driver now retains only bounded
public process/exception/method identifiers for future failures. Exact sources,
runs and the retained failure are in [S191 traceability](../TRACEABILITY.md#s191-android-release-preparation).
This qualifies the QA app's current source, not a signed v4 artifact or device.

## Sponsor card visibility follow-up — December 10

PR152's post-merge run exposed a driver assumption: at1080×1920, Next sponsor
was visible while the actual sponsor card was entirely below the viewport.
Cycling five controls then falsely reported an absent sponsor. The retained
screenshot/hierarchy proves the position; an earlier independent attempt had a
UIAutomator exit255 and remains unclassified beyond that device-command failure.

GIVEN sponsor controls are visible but the card is below the viewport WHEN the
journey inspects the admitted sponsor pool THEN scroll until an actual enabled
sponsor-card resource ID has nonempty visible bounds before matching its ID.
Accept bare/qualified Android IDs, reject zero-area/disabled/other IDs, retain
finite swipe/time limits, and still fail an absent pool, external handoff or
wrong showroom. Keep business identity, native foreground focus, Back and saved
inquiry/database assertions unchanged.

This follow-up changes the test driver/regressions and documentation only.
Application/native/package/assets remain identical to published807ebfca. Every
required current-head quality job and actual Android QA still runs before a
protected merge and again on main. DEP-052's narrow CI-only deploy exception
avoids a redundant Netlify build; no new signed app or hosted data write.

## Remaining coverage

The QA app uses the existing English UI and accessibility labels. FE-079 changes
only its disposable synthetic merchant data; it publishes no production behavior. Add locale/font-scale,
offline/recovery, owner Auth/edit/publish and broader web/native parity cases
incrementally after this first real smoke. Missing Auth/push credentials remain
explicit coverage gaps. Native accessibility nodes do not prove TalkBack, and
an emulator does not prove physical-device keyboard/push or Play delivery.

## Rollout and rollback

Land the isolated workflow after its native run and required quality checks pass;
inspect actual screenshots before claiming native visual qualification. The test
build is disposable and never uploaded to EAS/Play. Removing/disabling the QA
workflow stops future runs; cleanup drops only its validated local fixture schema.
Production release, hosting, credentials and databases require no mutation.

## Readiness

Scope, exact QA target/identity, negative contracts, tests and rollout are explicit.
Master §22 describes the implemented native QA boundary and its remaining limits.
Ordered execution is checklist S195; the recurring demo simulator remains S194.
