# AfricMade active delivery checklist

Current product authority: [master brief](../AFRICMADE-MASTER-PROMPT.md).
Requirements and evidence: [traceability](../specs/TRACEABILITY.md),
[DEP-049](../specs/deployment/DEP-049-africmade-domain-and-app-cutover.md).
Updated 2026-11-30. This working board replaces dated `CURRENT` labels; it does
not authorize a provider write or rerun an already completed migration/build.

## Phone workflow parity and Play preparation

1. [x] Compare the buyer flow and owner tasks in Expo with the existing web
   workflow. Reproduce the support list's dependency on Workspace and its
   always-visible new conversation form.
2. [x] FE-019/FE-053/FE-075. Load support and inquiries independently, surface
   conversations and unread replies, and carry attachments into a new mobile
   support conversation. Confirm return navigation and reply from web staff.
3. [x] Verify the buyer’s search, detail, inquiry entry and Back in desktop and
   phone Chrome and Expo. Verify owner draft save/discard and the support
   attachment, staff reply, unread acknowledgement and owner follow-up across
   320 px Expo and 390 px Chrome. Review the browser disclosure at 390 and
   1440 px. The mobile API attachment authorization and retry regression passed.
4. [x] FE-053/FE-070. Put the product identity and availability before the
   media gallery on short phones. Chrome and Expo confirmed the open product,
   inquiry entry and search restoration at 320 px. Desktop Chrome still shows
   the product alongside its gallery. Android QA run 46540968660 confirms
   the first-screen inquiry action, keyboard, system Back and a persisted
   practice inquiry for the same application source. The owner support
   exchange passed in Expo and Chrome.
5. [ ] Run full gates, integrate through protected main and verify web delivery.
6. [x] DEP-044. Validate the store icon, feature graphic and listing copy.
   Prepare the closed-test worksheet and four opaque 1080 × 1920 Android
   screenshot proofs. Review against the newly signed bundle in the
   publishing stage.

## Workspace and test reliability

1. [x] FE-026. Operations managers without the persisted business grant land in
   Business support. Grant and permission regressions passed. Chrome verified
   the complete workspace wordmark at 1440, 960, and 390 CSS pixels.
2. [x] FE-053. Use explicit boolean guards for native video, product form, and
   email-change content. Mobile types, rendering and build checks passed.
   Expo verified the owner workflow. The rendering gate runs in required CI.
3. [x] DEP-027. Owner/video captures verify the disposable target on alternate
   ports. All 27 browser scenarios passed on an alternate family. The bounded
   local seed retry passed after two three-minute fixture timeouts.
4. [ ] Verify exact-head CI, follow the protected merge and confirm the live web
   source. Android CI qualifies the native source for the tested scenarios.

## Audit fixes for buyers, sign-in and delivery

1. [x] FE-070/FE-065 and FE-075. Carry the public example flag through product discovery, details, inquiry choices and individual receipts. Installed Chrome and Expo web passed the buyer review. The disposable mixed-recipient inquiry test verified individual receipts and no duplicate on retry.
2. [x] FE-038/BE-031. Keep the browser sign-in form inert before hydration and use POST for credential-bearing forms. Installed Chrome and the disposable provider tests verify the disabled form and the ordinary OTP journey.
3. [x] DEP-002. Repair the discovery projection and map fixtures and include them in required browser CI. The owner and staff acceptance journey passed, including reopening a saved product. The production build, mobile API and inquiry gate passed.
4. [x] DEP-045, DEP-052 and DEP-044. Prepare the [supplier pilot](operations/ENGINEERING-READINESS.md#assessment-follow-ups), [recovery drill](POSTGRES-ONLY-RUNBOOK.md#production-recovery-exercise) and [signed-device validation](play-store/READINESS.md). The isolated application-schema restore passed.
5. [ ] Confirm the consenting pilot suppliers, qualify the production Auth/private Storage restore and acknowledged alert, then exercise the signed app on a physical Android phone and the approved Play test track. Production backup availability requires an authenticated Supabase project session.

The two temporary local Android sessions ended at startup or hierarchy capture
and were closed. Use the source-bound Android QA workflow for verification of
the implemented native controls.

## Retire former public domains (DEP-049 / DEP-029)

1. [x] Match the served release to protected main. Read the actual Netlify site
   bindings, runtime URLs and Supabase Auth primary, callbacks and email branding.
2. [x] Correct current showroom design materials, the hosted status target and
   the finite callback-retirement policy. Verify exported content and retained
   data-format compatibility. The identity check and 62 Auth guard cases passed.
3. [x] Inspect all 17 present worktrees against published `5fbcdf98`. Ten
   older checkouts contain 215 uncommitted paths. Of these, 99 require
   individual review. The 116 others match deployed content, its history or a
   deletion already in main. Preserve that work separately from this release.
4. [x] Qualify the source through protected GitHub and automatic Netlify publication.
   [PR #129](https://github.com/falmata-tech/suqpage-saas/pull/129) is on main.
5. [x] Promote africmade.com as the primary Netlify domain. Current provider
   readback lists only www.africmade.com as an alias.
6. [x] Retire the former managed Auth callbacks and hosting aliases. On November
   28, Supabase readback allowed only https://africmade.com/auth/callback and
   Netlify listed only the AfricMade apex and www hosts. The production HTTPS
   browser tests reached public showrooms. Older builds that depend on a
   retired host need an update.

## Somali interface (FE-049)

1. [x] Define selection, restoration, plain-language wording and fallback in FE-049.
2. [x] Review the Somali catalog, inquiry framing, notifications, missing showroom and web/Expo selection paths.
3. [x] Focused catalog, runtime, selector and alert tests passed. Chrome 158 passed
   the seller/buyer About tabs, product search and literal product names, the
   translated Honey subcategory, 404 page and reload at 320/390/1440px. The
   320px selector has a 44px target and enough room for Soomaali. Expo web at
   390px retained Somali on reload, showed the localized Account screen, and
   returned all three local honey products when the buyer selected Malab. The
   web and mobile public endpoints returned the same three names.
   Owner Inbox, staff Support history and admin Businesses each passed at 390
   and 1440px. Agent visual review passed. Local screenshots are in
   `.local/somali-review/`. Independent first-language review is outstanding.
4. [x] The production build and release gate passed, as did web and Expo
   typechecks, the complete check sequence (including 485 UI cases), and all
   23 browser acceptance journeys in a fresh provider stack. The Somali buyer
   journey compares the full displayed list with the original API product names.
5. [x] PR #127 merged as `7e188ecc`. A production Chrome session selected
   Soomaali, reloaded, and matched all three visible Malab results to the API.
6. [x] Fix the selected name clipped at 390px in production. Local Chrome
   showed the complete Soomaali label at 390px and Afaan Oromo at 320px.
   All four choices fit with a 44px touch target and no page overflow at
   14 viewport widths from 320px to 1440px. Browser acceptance now checks
   the selected label against the intrinsic native control width.
7. [x] Publish the header adjustment in [PR #128](https://github.com/falmata-tech/suqpage-saas/pull/128).
   Both focused tests passed against live production on November 28. All four
   language names fit at 11 phone widths, and the Somali preference and Malab
   results matched the public API after reload.

## Launch workspace audit and Market filters (FE-065 / FE-078 / BE-066)

1. [x] Inventory web, mobile, direct APIs, staff roles, Support cases and
   notification delivery.
2. [x] Carry query, department, subcategory, geography and Made to order between
   Market views. Verify the applied results in desktop and phone Chrome and
   Expo, plus isolated PostgreSQL exact/fuzzy discovery and geography.
3. [x] Retire AfricMade transport chat, plans and shipment tracking on web and
   native. The focused acceptance test reads HTTP 410 from the old surfaces,
   including mutation URLs. Retained transport cases are excluded from the
   active Support queue and are denied through Support reads/replies.
4. [x] Review the owner Account, page, products, business details, Inbox and
   Support, the business editor's workspace, and the admin and operations
   surfaces. Send one local owner message, Join and reply as the assigned
   Support agent, verify SQL persistence and owner readback, and verify
   cross-tenant denial. Restore phone-web Inbox access from Account.
5. [x] Publish through [PR #126](https://github.com/falmata-tech/suqpage-saas/pull/126).
   The release verified 18 retired routes return 410 and that filters carry over
   in both directions. PR #130 retested the current discovery and buyer workflows
   and verified the live results on desktop and phone.

Browser and API evidence is in `.local/launch-workspace-review/`. One staff
Inbox navigation recovered from an interrupted development Suspense stream.
The targeted owner and staff Inbox retest completed without browser errors.
The walkthrough sampled real workspaces and core tasks. It did not execute
every admin mutation or use real customer accounts.

## PWA installation (FE-034 / DEP-025)

1. [x] Add the install action below the desktop navigation links and in the
   compact phone header for visitors and business owners.
2. [x] Exercise the real Chrome installability signal, 320px phone help,
   offline retry and reconnect. Chrome reports zero installability errors.
   The worker caches only the generic offline page and selected static assets.
   The protected browser job also runs the PWA shell checks.
3. [ ] Qualify installation from deployed HTTPS on physical Android and iPhone.
   The local rehearsal enables the worker at port 3132 with
   `NEXT_PUBLIC_SUQPAGE_PWA_DEV_PREVIEW=1` on loopback.

## Example business About stories (FE-023 / FE-040 / BE-022)

1. [x] Compare the 66 local profiles with the 66 entries in the published demo
   inventory. The rosters differ by two businesses, and Sheger has different
   work on each roster.
2. [x] Write two paragraphs per business from its actual example catalog.
   Verify the fresh seed and refresh the 66 already published local profiles
   through ordinary page saves. Include separate copy for the two
   production-only businesses and the published Sheger catalog.
3. [x] Verify all 66 local pages and the exact stories in the public API. In
   Chrome at 1440px, 390px and 320px, expand a story, read it without a nested
   scrollbar, collapse it and go to Products. In 390px Expo web, verify both
   paragraphs and the Products section for Tana and Zema.
4. [x] Apply the reviewed copy through the demo-only safeguards. A current
   public API read on November 28 matched all 66 entries to the approved copy.

Local review passed on the existing preview at port 3127 and Expo web at 8082.
The operational readback confirmed the edits were About-only and preserved
prior page revisions. The focused 320px acceptance test and full
`npm run check` passed. The browser evidence is in `.local/nov21-story-review/`.

## Grouped storefront release

- [x] Keep the cover and playback at 240 px on desktop, 210 px on phone web and 210 px in Expo. Chrome confirmed the image during a delayed load, real playback after loading and a retry after a failed request. Verify the player on the published host before reporting delivery.
- [x] Classify all 264 demo products into reusable product groups. Local PostgreSQL proves exclusive department membership. Desktop, phone web and Expo confirmed Home, then Candles & decor, then Pure Beeswax Candles.
- [x] Review the published demo roster against the creator footage and bind the exact before-images. Disposable PostgreSQL verified changing and rolling back both providers and both legacy examples. Apply the guarded plan only with the full release candidate qualified, then verify 66 showroom stories, 264 product videos and process chapters.
- [x] Rewrite About and default to the seller section. Retire the logistics-company link, send old bookmarks to About and refuse new requests on both former endpoints.
- [x] Finish the one-showroom transactions. On November 28 the public verifier
  found 66 approved social covers and 264 matching product video references.
- [x] Publish the grouped changes through protected main and Netlify and build
  the scoped local APK. The [PR #126 receipt](https://github.com/falmata-tech/suqpage-saas/pull/126)
  records the live checks and the APK from that release. The current inquiry
  release has its own local APK candidate.

## Small map clusters and public catalog review

- [x] Reproduce the production overview click. A four-business Dire Dawa marker opened a picker at zoom 5 with the same center.
- [x] Audit all seven public product filters and all 66 demo showrooms. All 264 products used managed MP4s. The same 24 product IDs appeared in both Agriculture and Food, including Pure Beeswax Candles. The subcategory menu exposes showroom shelf names.
- [x] FE-021 area-first activation verified in local Chrome with synthetic tiles. Desktop focused the four Dire Dawa businesses from zoom 5 to 10. Phone web focused the two Arba Minch businesses from 5 to 11 and Expo from 6 to 11. Each first tap kept the list closed and each second tap opened the same members. Native camera dispatch passed a controlled test. The previously built APK predates this change.
- [x] Verify the released map cluster and catalog behavior in PR #126. Production
  Chrome zoomed to the area on the first tap and opened the list on the second.

## Android honey playback and web delivery

- [x] Diagnose the previous Seasonal Raw Honey failure (FE-053). On the same API 35 emulator the original APK played 583 frames over 19.7 seconds with internet access. Its referrer used the configured production package despite the installed local suffix. The 20-second startup deadline could discard an otherwise viable frame. The earlier run did not record which error fired.
- [x] The rebuilt local APK installed and opened Seasonal Raw Honey on the API 35 emulator. After pressing the gallery and YouTube Play controls, the video advanced from 19 to 77 decoded frames and from 1.24 to 3.45 seconds. The WebView reported the installed package origin, `https://com.africmade.app.local`. APK SHA-256 `79dd368a0fe0776d8af18f590a4fdb10c298777f857d0b246417f5605b078072`.
- [x] Integrate the web candidate through PR #125. PR #126 then verified the
  current showroom and gallery players on the published site.

## Local seven-category update

- [x] Broaden the seven public labels while preserving weekday keys and existing assignments.
- [x] Connect published product groups to web and mobile Market filters and check exact and approximate searches.
- [x] Assign a selected TikTok or YouTube clip to each of the 66 local demo identities. Verify that all 264 products and all 66 stories use their showroom’s reference in freshly seeded PostgreSQL. The [selection list](operations/handoff-2026-11-14/S197-CANDIDATE-SOURCES.md#current-local-selections-for-the-66-showroom-portfolio) records each showroom and creator link.
- [x] Review the filtered local Market on web and Expo and the saved creator galleries on phone-width web. Build Android locally. The debug-signed `com.africmade.app.local` APK contains the JS bundle, arm64-v8a and x86_64 native libraries and the loopback API/Auth origins. Local artifact SHA-256 `56ba713368b60a58049b1ccb5b44843e16ff2a04c36226f9cecad02d5a0e278b`. The APK installed and cold-launched on the API 35 x86_64 emulator. Food → Honey returned both expected Blue Nile Apiary products, and Seasonal Raw Honey opened from the results. Its YouTube player showed “Video unavailable” on first play and on retry. Physical-device testing remains open.

Local web (port 3127) at 1400px and 390px and Expo web (port 8082) at 390px showed
Honey & Comb Gift Box and Seasonal Raw Honey after selecting Food, drink & fresh
produce → Honey. The web URL survived a reload. The same local map query returned
Blue Nile Apiary only. A PostgreSQL fixture checked exact and typo product search,
inactive groups and excluded businesses. The Featured layout checks passed in English,
Amharic and Afaan Oromo. The S197 candidate-source notes track the remaining footage.


## Current position

Protected main includes the grouped storefront release (PR #126), Somali
and the phone header fix (PRs #127–128), domain source cleanup (PR #129), and the
multi-business inquiry list (PR #130). PR #130 passed all five protected checks
and Android QA. Its merged commit `57d017b4` was verified at both public widths.

Netlify project `africmade` publishes protected main automatically. The primary
domain is `africmade.com`, with `www.africmade.com` as its only alias. Deploy
`6b0afd6ce215cdcfafdc049b` reports healthy with source `57d017b4`. Provider
callback and physical app evidence are kept in their owning items.

Supabase project`sjeiiqxgscuqajpgddcc` is active/healthy on application ledger83.
The already-applied81 trigger/privilege hardening is verified and recorded without
replaying data patches. The four simulator tables have RLS, no public API-role
privileges and only admitted server access. All six real-business content/history
fingerprints are preserved. The exact64-public-demo/256-product cohort remains
enrolled, but its control is operator-disabled after the six-grower category
correction. Every business had advanced before the pause. Current public shops
retain their published catalog/page versions; the six changed categories require
simulator enrollment reconciliation before any further stage. S196 records the
earlier full-cohort evidence.
Managed Auth now shows the AfricMade display sender and permits only the
AfricMade callback. The separate support-mailbox change remains deferred.

The current signed `com.africmade.app` candidate is version 4, built locally
from protected main `74ce74e6`. Its AAB and derived APK passed independent
inspection and comparison with the signed v3 predecessor. Physical Android,
16 KB runtime, FCM/EAS sending credentials, actual push, store screenshots
and Play qualification remain unfinished.

### Local takeover setup

The dedicated AfricMade Supabase instance on this Mac uses API port 57321 and
PostgreSQL port 57322. The standard 54321/54322 pair belongs to another project
on this machine. The local developer launcher accepts a matching loopback pair,
uses the configured app port as its public origin and can start the dedicated
stack from `.local/africmade-dev-project`. Its local Storage bucket
`mirtpage-media` is private, limited to 10 MiB and accepts the media types in
`supabase/config.toml`. The provider tests use the matching loopback API together
with an isolated test schema. The category/media preview runs on port 3127.
The local portfolio test creates new records in a disposable schema. The phone-width
saved gallery checks played both YouTube and TikTok. Web and mobile typechecks
passed. The Expo zoom-navigation test passed in isolation after its initial
timeout during compilation. The full browser acceptance build compiled but
stopped twice at Next.js 16.4.2’s security advisory before browser scenarios ran.
The historical Support migration fixture also stops at its schema 80 guard. The
repository is on schema 83. The discovery, identity and product upkeep checks passed.

## Surface status

| Surface | Source / evidence | Remaining qualification |
| --- | --- | --- |
| AfricMade web source | The inquiry workflow in PR #130 passed protected PR/main quality and native QA. The [handoff](operations/AGENT-HANDOFF.md) records the verified main baseline | Qualify new source changes through the existing GitHub workflow |
| Published website | Automatic Netlify delivery, S197 video assignments and S199 showroom stories are verified. The demo simulator is operator-paused and public transport is retired | Simulator resume requires separate S196 verification |
| Android development QA | Actual navigation, keyboard, Back, live product update and saved inquiry pass in an isolated emulator | Native owner/locales/offline, physical devices, push and Play remain separate |
| Android new package | Signed v4 AAB and APK verified locally from `74ce74e6` | Device, push, screenshots and Play checks |
| Android former packages | Retained signed artifacts and compatibility records | Historical inputs; do not submit them as the new package |
| AfricMade Play app | Previously verified Free/App draft, local listing material and statically verified signed v4 artifacts | Current Console readback, declarations, screenshots, submission and testing |

## Ordered work

### Reviewed agriculture demo memberships (BE-067 / BE-029)

- [x] Align the fresh local seed with the already corrected public outcome:
  all six reviewed growers have Agriculture plus Food & drink, while food mills
  28/32 remain Food-primary. Test the exact eight-business cohort and fresh
  seed behavior. The 2026-11-18 deployed public Agriculture result still has
  only the six intended growers. Keep the simulator operator-paused and use the
  reconciliation readback below to qualify the current bindings.

- [x] Correct production memberships for only grower IDs 5, 6, 27, 29, 31
  and 33 in one guarded transaction with a protected private before-image.
  Retain Food & drink membership and leave both food mills Food-primary; add no
  category key. Public Agriculture Market readback returns six growers.
  The direct operation did not use the separate finite request source.
- [x] Set hosted simulator control to `enabled=0` and
  `pause_reason='operator'` in that transaction. Readback found 64 active
  enrollments, zero individually paused enrollments and zero pending requests.
  This isolated the six stale bindings for the reconciliation below.
- [x] Reconcile the six grower bindings in the reviewed media rollout. A
  November 28 read-only check confirmed the saved reconciliation receipts and
  matching category lists for six enrollments and 24 products. The simulator
  is still operator-paused. Any resume needs its own current-stage verification.

### S199 — concise starter and demo copy (BE-039 / FE-067)

Dependency: one visible `Example business` marker for public demos, private
starter publication safety, and current web/Expo owner forms.

1. [x] Remove repeated sample/example labels from new private starter fields;
   preserve detection of retained private starters and the publish guard.
2. [ ] Remove remaining example helper copy from owner/staff forms and review
   the affected web and Expo journeys at desktop and phone widths.
3. [ ] Run focused starter, localization and type checks, then source-match
   protected CI and publish. Existing hosted private starter rows are out of
   scope for automatic rewriting.

   Local source-matched Chromium inspected owner Business details, Add product,
   private Publish review and one demo showroom at 1440/390px. Amharic and
   Afaan Oromo Add product also fit at 390px; all ten captures had no overflow
   or page errors. The private publish action stayed disabled and the public
   showroom had one marker. Receipt: `.local/label-review/receipt.json`.
   Installed Google Chrome and the Expo journey remain unverified here.
### S200 — one clear demo marker and direct showroom copy (FE-070 / BE-067)

The owner requests one “Example business” badge on each fictional showroom and
removal of repeated fixture disclaimers from business/product copy. The public
66-showroom read-only audit found one badge on every page, stale “fictional”
story text on 45 pages and simulator-written “example” status text on 56 pages.
Legitimate product samples and supply facts remain. Keep private owner-authored
drafts and real tenants outside the automatic correction.

1. [x] Inventory all 66 public demo pages and identify the recurring source and
   published-data fields. The 2026-11-15 public HTML audit covered 66/66 HTTP
   200 pages with one badge each; its local snapshots are ignored.
2. [ ] CURRENT: change version-one simulator copy templates without changing
   timeline/facts; update FE-070/BE-067, focused tests and source-bound visual
   checks. Review and publish a separate protected source PR after media rollout
   source safety is clear.
3. [ ] After video maintenance and normal-schedule restoration, source-qualify
   the S200 operator, bind the 64 reviewed current targets inside the database,
   and protect only selected public text and hashes. The read-only aggregate
   finds 50 business summaries, 49 published scenario introductions/About
   prefixes, 162 product descriptions and 57 lead-time fields with the old
   wording; IDs 10 and 41 are already clean. The operator must preserve real
   merchants, unrelated private drafts, contacts, media, scenario progress and
   immutable history. It may update only the current published demo draft mirror
   together with the new publication and acknowledged baseline. A four-row
   private projection export was rejected by automatic approval review; do
   not retry it. Verify every public page after publication and ensure the next
   simulator tick does not reintroduce the removed words.
4. [ ] Use a finite one-minute Netlify copy-only worker window (22:30–01:30
   UTC, at most 180 invocations) for batches of four, stopping at the exact
   cutoff even if delivery stalls. Route the short scheduled trigger through
   the signed background worker with a bounded transaction and replay receipt.
   Remove the signed background endpoint/helper and restore the normal
   three-times-daily schedule in a separate protected source change after
   64/64 guarded corrections and zero pending requests; then resume stages
   under exact control state.

### S197 — relevant, working demo story and product videos (FE-061 / BE-049 / FE-057)

#### Current owner direction — one social URL per showroom (2026-11-18)

The owner wants one relevant TikTok or YouTube URL for each example showroom,
reused as its story/process video and every product's only video. The first-party
MP4 plan below is superseded; its open checkboxes are historical and must not
be executed. The 2026-11-18 public readback at deployed main `00e92fca` found
66 MP4 story covers, 264 MP4 product videos, and zero showrooms with one shared
video. The local fixture uses older YouTube refs and is not a production
before-image.

1. [x] Verify current main and the public effective video references.
2. [x] Publish one reviewed clip per showroom. The current roster uses 63 YouTube
   and three TikTok covers.
3. [x] Complete the guarded correction and its replay, rollback, drift and tenant
   tests. [PR #126](https://github.com/falmata-tech/suqpage-saas/pull/126) records
   the qualification and live desktop/phone playback samples.
4. [x] Verify the deployed public references. On November 28 the live public
   verifier matched all 66 story covers and 264 product videos to the approved
   roster. Reference verification and player observations are recorded separately.

#### Historical first-party MP4 plan — superseded, do not execute

#### Separate showroom process videos

- [x] Review the full 66-business process-video field against actual prior
  footage notes. Fifty-five need replacement: 53 enrolled, plus legacy IDs
  50/62; preserve 11 subject-fit clips. The new approved first-party business
  assets and exact public target list are available for a finite correction.
- [ ] After the guarded legacy video rollout, deploy the exact enrolled
  `process_media_correction` operator; qualify its PostgreSQL apply, replay,
  inverse, late rollback, tenant exclusion and resumed-stage behavior.
- [ ] Back up current process refs, versions and enrollment fingerprints outside
  Git. Apply exact requests while control is operator-paused, then verify all
  55 process players, immutable retained versions, audit receipts, untouched
  products/pages/progress and preservation of the 11 reviewed clips before
  restoring the normal simulator schedule.

#### Legacy demos outside simulator enrollment

- [ ] Publish the approved first-party MP4 assets for demo businesses 50 and 62
  and verify exact files, source rights, phone web/Expo playback and deployed
  byte-range responses before changing public media refs.
- [ ] Capture the private selected-field before-image for those two businesses,
  verify both remain ownerless and derive the same current platform admin from
  both draft updaters and latest publication publishers inside the database.
  Inspect existing request-row statuses, then queue exact
  `unenrolled_media_correction` plans through the disabled simulator worker.
  Rearm only a reviewed accepted/rejected row; never overwrite pending input.
  The operator path is limited to those IDs and their eight exact products;
  each ordinary product update records a service note and the admin actor.
- [ ] Verify two accepted private requests, distinct media audit receipts,
  ordinary catalog/page version increments, all two covers/eight galleries,
  preserved nonmedia fields, no enrollments, and public web/Expo playback.
  If reversal is required, use a separately reviewed inverse plan with fresh
  versions and protected before/after evidence.

#### Liya Soap Kitchen phone playback follow-up

- [ ] Package five source-reviewed, first-party Liya soap clips from the approved
  fictional showroom artwork: one story and one for each of the oat, citrus,
  coffee and wrapped guest products. Record SHA-256, dimensions, codec, rights,
  product fit, phone playback and deployed byte-range delivery.
- [ ] After an exact protected before-image and hosted admission, correct only
  Liya business 21's cover and product 81–84 media through BE-049 while the
  simulator is operator-paused. Keep first gallery photos, page copy, product
  facts, stages and other tenants unchanged. Verify public web/Expo playback,
  accepted request/hash and normal simulator continuation before closing.

The follow-up is prompted by a production phone-web unavailable state for
Liya product 81's TikTok player and a separate intermittent test-player failure.
The earlier 15 first-party business corrections remain complete.

The owner requests a careful visual and playback review of all66 active demo
showrooms and all264 current products (64/256 simulator-enrolled plus two
legacy demos), replacing missing, broken, poor-quality
or unrelated videos. Retain the liked farm/wheat footage in suitable contexts.
A business's qualified story video may serve its related products. Include a
relevant public TikTok example and verify actual inline web/native playback.
Real merchants and the private reviewer are excluded; contacts/photos/identity
and scenario progress remain protected. National origin is not a quality test.

- [x] Local Expo web dependency (BE-044): when this managed host reserves 8082,
  select exact loopback 8083 in the ignored runtime settings. The development
  API admits only the selected port's exact loopback origins; focused CORS and
  launcher checks pass, and the real 390px Expo preview loads the local Liya
  shop and four products.
  This qualifies local preview access, not external video or installed Android.

1. [ ] CURRENT: inventory exact effective refs, watch current footage and proposed
   creator-sourced replacements, and record per-business/product relevance and
   actual playback/quality evidence; do not admit a thumbnail or title alone.
2. [x] Qualify a finite, version/identity-fenced media correction through ordinary
   product and page commands. Reuse existing private requests while paused;
   reject drift before writes, retain history/photos/order/scenario facts, and
   acknowledge only that exact media change in the enrollment's baseline/hash.
   Do not reset, re-enroll, blind-refresh fingerprints or add a sync daemon.
3. [ ] Prove rollback, replay, preserved stage/cycle, real/private exclusion and
   effective gallery/publication coherence on disposable PostgreSQL. Exercise
   actual desktop/phone web and Android inline playback, including TikTok;
   record provider/device limits honestly before full required gates.
   PostgreSQL rollback/replay/continuation and full388-stage coverage pass.
   Actual Android TikTok progress, player unmount, live update and inquiry
   persistence pass in43607030339 attempt2 on the finite qualification branch.
   Attempt1's later adb connection failure is retained. PR75's final-head
   web/Expo live-media run `43644041451` at `4a9fd72` passes decoded TikTok
   progress and unmount; all five final-head quality jobs in `43644041447`
   pass. The portrait fix is merged as main `ff94208`, with a healthy live API
   reporting that source. Later hosted replacements are recorded in step 4.
   Portrait web/Expo correction (FE-057) is ordered within this step:
   (a) [x] inspect PR68's source-bound partial verdict and the current gallery,
   dialog and Expo stage rules; (b) [x] specify and implement a bounded portrait
   product stage with photo-return behavior; (c) [x] check real CSS geometry and
   actual desktop/phone web plus Expo playback and unmount. Component geometry
   passes with controlled frames at 1440/390/320, including both vertical edges,
   photo return and retained dialog. The real local web gallery at 390/1440
   contains the full portrait iframe in its 630px stage and restores the photo
   stage on return. Expo 8083 loads the disposable four-product API (HTTP 200),
   contains its 270px portrait frame, and unmounts it on Photo 1. Local TikTok
   content remains blocked. PR75's final-head run `43644041451` repeats the
   decoded 720×1280 TikTok video advancing on desktop web, phone web and Expo
   web after the earlier inspected run `43642623765`; captures contain the
   complete frame and source-bound soap footage. The fixture is disposable
   and does not qualify all64/256 media. PR68's fixture branch remains
   evidence only; the merged portrait fix carries no installed Android claim.
   (d) [ ] Keep an active portrait player selected when Replay receives browser
   focus, while preserving gallery-scroll/thumb/arrow photo navigation.
   PR77's first disposable product94 run passed Replay on web and Expo; its
   second run reached the video end, then web Replay focus scrolled the gallery
   back to Photo 1 and detached the iframe. A controlled local reproduction
   measured that scroll and a CSS-only containment probe kept Replay active and
   Photo 1 navigation working. The focused source fix also settles an incomplete
   gallery scroll and restores the portrait arrow hit target; two deterministic regression
   cases pass and installed Chrome 151 confirms partial/full scroll and arrow
   return on the disposable product at 390/1440px. The exact provider frame did
   not attach in two bounded local follow-up attempts. PR82's fixed-head
   disposable product94 run `43651574483` then decoded the exact 9.843s
   TikTok on desktop web and Expo web twice: Replay reset to zero, progressed
   again and kept desktop Video 2 at scrollLeft=clientWidth with snapping off;
   Photo 1 and reload/unmount passed. Phone web showed the provider's Video
   unavailable state on both attempts before Replay, so its source-bound Replay
   remains open. The orange mango/papaya butter, packaging and large overlay
   still disqualify this clip as Sena's demo media. Touch drags inside the iframe
   did not move the gallery in local Chrome; provider/device gesture behavior
   remains a separate UX qualification.
4. [ ] Retain protected before-images and the exact admitted media manifest;
   deliver qualified source normally, apply bounded corrections while paused,
   verify all66/264 public effective media and preserved data, then resume only
   the unchanged reviewed cohort. Refresh the monitor's approved media baseline
   to the retained after-image and verify scheduled continuation. Hosted
   progress on 2026-11-15: 51/66 active demos have a corrected published cover
   and all four product videos (204/264 product slots). Forty-nine enrolled
   showrooms used accepted BE-049 requests; legacy demos 50 and 62 used guarded
   direct corrections. Protected before/after full-row checks passed for these
   corrections. The first four completed showrooms (8, 21, 48, 62) also have
   PR80/84/93/94 decoded web/Expo playback and public page/mobile API readbacks.
   Local Expo preview mirrors the 49 enrolled corrections; its latest 46 shop
   APIs and Expo routes returned HTTP 200 with exact cover/product refs. This
   does not qualify every hosted player or installed Android device.

   Earlier Liya evidence retained from the hosted correction: business 21's
   Bramble Berry story `tiktok:7703762862484851981` and product 81's Ashley
   Marie Soap oat example `tiktok:7692083064184245517` were admitted by
   BE-049 operation `s197_liya21_story_oat_20261115_a` (audit 6854).
   Draft/publication revision 23→24 and business version 24→25 advanced;
   the other 63 enrolled demos and 252 products were unchanged, and simulator
   slot 29911705→29911712 resumed without drift. Its protected before-image
   is under `.local/s197-liya-story/`. Product 81 decoded on desktop, phone
   and Expo web; phone Replay passed, while desktop/Expo Replay and installed
   Android remained open in that run.

   Fifteen showrooms (60 products) remain: 5, 7, 27, 28, 31, 32, 33 and 61
   have fitting farm, grain or pasta footage awaiting playback qualification;
   6 needs a beeswax-candle clip and 29 an egg clip alongside their fitting
   existing stories; 15, 22, 30, 47 and 60 need playable clips for electric
   stoves, pressed oils, spices, lighting and sewn hygiene goods. Keep this
   step open until their corrections and full public playback checks pass.

   First-party contingency (ADR-0035): [x] review static demo-only MP4 parser,
   web/Expo player and single `Example business` label; [x] obtain and record licensed or
   original assets with SHA-256, source rights and business/product fit;
   [x] verify local phone web/Expo playback; [ ] verify deployed Netlify
   size/range delivery; [ ] apply only exact BE-049 demo corrections
   with protected before/after images. All 15 packaged files passed SHA/source
   checks; two representative businesses (15, 60) decoded in local phone web
   and Expo web cover and product players with HTTP 206 range reads. Protected
   local fixtures were restored. This
   contingency authorizes no asset publication or hosted media write by itself.

S196's full64/256 exact-version readback and documentation are recorded below.
S191's signed phone APK remains a separate active dependency; a video audit or
emulator build does not complete it.

### S198 — limited hosted demo simulation (BE-067 / DEP-054)

Owner instruction 2026-11-15: keep the existing Netlify simulator, reduce its
schedule to exactly 09:00, 13:00 and 17:00 Ethiopia time, and advance more
businesses in each invocation. The selected cron is `0 6,10,14 * * *` UTC.
The adapter accepts at most 15 minutes of delivery delay, with one slot per
scheduled hour. At most four due businesses start in a tick, no new stage starts
after 12 seconds or without an observed-stage and commit reserve, and successful
work is capped at 12 stages per UTC day. The
existing private control row may lower that cap; its historic 2,880 setting
cannot raise it. The 23-second transaction and 256MiB database limits remain.

1. [x] Read the hosted control/cohort and recent run counts; confirm the
   function is already hosted and the selected schedule fits Netlify cron.
2. [x] Record the owner's exact three daily times and the honest throughput
   tradeoff: 64 businesses require at least six days per rotation at four
   stages/tick, or about 22 days at the observed one stage/tick.
3. [x] Implement the bounded adapter/runtime change and update controlling
   specs. Source-matched worker, focused PostgreSQL, typecheck, spec and Netlify
   readiness checks pass. The full64/256 fixture passed before the final
   timing-reserve edit; rerun it in source-matched CI before protected delivery.
4. [ ] Run the required release/CI gates and integrate through protected main.
   The unrelated local Docker restore operations fixture failed its readiness
   probe; diagnose that environment gate without weakening simulator checks.
5. [ ] Verify the published cron and next
   scheduled execution, then compare aggregate elapsed time, advanced count,
   database growth and active/paused membership. Do not reset the hosted
   `used_today` counter; the new code cap may defer work until the next UTC day.

### S196 — every public demo business and current product (BE-009 / BE-067 / DEP-054)

Owner instruction: expand the service to all demo businesses and all current
products. Production inventory is 64 public demo businesses with 256 published
products; the private draft reviewer and real/new accounts remain excluded.
The earlier three-business canary is qualified, not the requested final scope.

1. [x] Inventory the exact public demo/business/product set and current budgets.
2. [x] Implement coordinated whole-catalog scenarios through ordinary
   validated upkeep commands, one catalog version per business stage, identity/
   version fences, and unchanged global execution/storage budgets.
3. [x] Prove full-catalog timelines, mixed kinds, phase coherence, complete
   coverage, fairness, failed-member rollback, replay/drift and tenant exclusion;
   qualify actual UI refresh and all required source checks.
4. [x] Retain protected before-images and the exact64/256 manifest, deploy
   compatible code, apply additive private schema, admit the full reviewed set
   while paused, and verify real/private-data preservation before resuming.
5. [x] Observe scheduled full-catalog stages in production, verify every public
   business/product against immutable publications, update monitoring to the
   admitted manifest, and record exact delivery/coverage evidence in S196.

Full production rotation and all64/256 exact-version readback pass under the
initial minute schedule. S198 changes the cadence after its protected rollout;
its longer rotation replaces the former 70-minute monitoring threshold.

Do not infer new enrollments from a demo-looking name, publish the private
reviewer, delete immutable histories, expand billing, or overwrite human drift.
The signed phone APK remains a separate active request under S191; preserve its
canonical signer/Firebase/predecessor requirements while completing this scope.

### S194 — scenario-driven demo marketplace simulator (BE-067 / FE-079 / DEP-054)

Owner instruction 2026-11-13: operate a dedicated recurring demo service and
verify storage, public refresh and rendered changes after production deployment.
Use explicitly enrolled, marked demo tenants; real signups/accounts must never
be eligible. Google verification/mailbox S192 stays deferred by owner instruction.
The owner's clarification requires a scenario catalog with realistic timelines:
predefined stages coordinate related business/product changes and enforce their
consistency. Persist progress over time; never select independent arbitrary field
changes. Test complete scenarios, recovery and concurrent-human-edit protection.
The initial owner requirement was visible activity about every minute with
already-open public screens refreshed and measured storage/write budgets. S198
supersedes that scheduled cadence while retaining foreground refresh.

1. [x] Inventory supported business/product fields, current write/publication/
   refresh contracts and existing worker hosting; specify the simulated data
   matrix and cadence before implementation.
2. [x] Implement a bounded, idempotent scheduler with demo-only registration,
   current-flag/identity checks, concurrency control, pause/kill switch and safe
   run evidence; preserve contacts, identity/Auth, customers and notifications.
3. [x] Prove non-demo/new-signup exclusion, ownership/flag drift refusal, mixed
   data preservation, failures/replay and normal database-to-public-read paths.
4. [x] Qualify browser update journeys, required CI, exact hosted migration/data
   plan and production deployment; enable only the reviewed enrolled demos and
   independently verify scheduled runs and real-account preservation.

Complete for the reviewed initial cohort: Selam Weave, Addis Metalworks and
Green Terrace Farm. The initial minute schedule advanced at most two coherent
stages, and public screens refresh at15s while active. Actual scheduled private
admission, canary0/1/2 transitions, normal stored/public readback and the open
production browser's retained unsent draft pass. All three enrolled demos start;
through the recorded window13 stages succeed without failed/paused outcomes or
duplicate business/slot. All six real businesses and histories remain unchanged.

The operating inventory owns fields, scenario/capacity values, budgets and pause/
recovery. Traceability owns exact source/deploy/test/artifact and protected
before-image receipts. New signups remain non-demo by default. The ordinary
upkeep path materializes legacy image/video fallbacks without changing effective
gallery references/order; the regression covers that form. Do not expand the
cohort, rewrite a paused baseline or raise spending limits as automatic cleanup.
Google mailbox S192 and signed release S191 remain separate unfinished work.

### S195 — native Android emulator development testing (DEP-053 / ADR-0033)

Owner instruction 2026-11-13: test the actual mobile application on an Android
instance while developing, inspect its UI and compare web/native capabilities.

1. [x] Verify local acceleration/tooling, existing native build prerequisites
   and managed-runner capabilities/costs. Keep public web preview distinct from
   a native emulator, real-device and notification-delivery evidence.
2. [x] Specify an isolated QA build/data target and reproducible emulator/UI
   workflow with screenshots, errors, interactions and web/native parity cases.
   Preserve production signing, Auth, customers and release-artifact admission.
3. [x] Boot an emulator, run actual app workflows, inspect evidence and fix
   demonstrated native gaps; wire repeatable checks into development/CI.

Initial smoke and the S194 live-update extension are complete: actual Android
map/search/product/Back/form/keyboard, open-screen scenario changes and independent
saved tenant/product inquiry checks pass. Screenshots were inspected. Exact native caching avoids the ten-minute
compile for UI-only iterations. Broader locale/filter/offline/owner workflows
remain follow-ups in `docs/MOBILE-TESTING.md`; DEP-044 signing/Firebase/physical/
Play admission remains separate. Protected integration/delivery follows DEP-052.

#### Android QA cache lookup

1. [x] Measure the manifest-only miss on PR #130. Adding the local inquiry check
   caused 8 minutes 36 seconds of Gradle compilation.
2. [x] Bind the lockfile, native config, assets, patches, and build/install
   scripts while excluding root verification commands. The local key tests
   verified matching digests for test changes and new digests for build,
   install, dependency and native input changes.
3. [x] Validate the new key and fresh Metro behavior in PR #131. The first run
   compiled and saved the new artifact. The cache hit is measured on a later
   eligible run with the same key.

#### Current AfricMade Play listing

1. [x] Compare the local Play draft with the business-only app. The draft still
   advertised a live logistics agent after AfricMade retired that feature.
2. [x] Revise the English and Amharic draft around discovery, showrooms and
   multi-business inquiries. Review the current-logo feature graphic and pass
   the copy limits, package and image checks.
3. [ ] Capture real phone screenshots from the admitted Android app and finish
   the Console review as part of the signed release.

### S192 — AfricMade support mailbox (ADR-0031 / DEP-029)

Owner instruction 2026-11-13: use `africmade.support@gmail.com` for all platform
outgoing email instead of the personal mailbox. Preserve provider administrator
login identities and customer/merchant contact addresses.

- [x] Inspect the existing transactional SMTP adapter and managed Auth boundary.
- [ ] Owner signs into the support Google account and creates app passwords in
  the opened browser. Keep values out of chat, source, logs and mobile builds.
- [ ] Verify exact Netlify/Supabase targets and recoverable before-states; set
  the transactional SMTP user/secret/provider and Auth SMTP sender/user/secret.
  Prefer separate credentials for independent revocation. No broad Auth sync.
- [ ] Update current public support/privacy/deletion contacts and translations;
  run focused checks, protected integration and normal Netlify delivery.
- [ ] Verify bounded sender/authentication and a labelled support-mailbox test;
  report provider acceptance separately from actual inbox receipt.

Current dependency: Google sign-in. No credential or provider setting changed.

### S193 — mobile messaging handoff and demo destinations (FE-066 / DEP-045)

Owner instruction 2026-11-13: fix blank WhatsApp/Telegram navigation on mobile
web and route only demo-business messaging contacts to `+19528552202`.

1. [x] Inspect the handoff and exact demo records; retain protected before-images
   and define acceptance before code/data changes. Never select records solely
   by a plausible business name or overwrite real merchant contacts.
2. [x] Fix mobile navigation without a blank popup, preserve copy/prefilled draft
   and visible failure recovery, and add desktop/phone regressions.
3. [x] Verify the reviewed demo-only messaging fields and their approved-number
   configuration. All 65 canonical/draft and 64 current published/public-API
   contacts already match and approve the owned number; no data or setting
   update is needed. Six non-demo businesses remain untouched. No messages sent.
4. [x] Exercise the affected public contact journey, pass required source gates,
   integrate/deploy, and independently verify all demo targets and real-business
   preservation. Expo/physical-app behavior remains separately identified.

Completed through PR #61 / main `c2075ec`: all five PR and post-merge checks pass,
including 134 browser/component cases and 20 acceptance journeys. The first
post-merge Chrome launch timeout was classified before a bounded successful job
retry. Netlify automatically published `6af78ed9cb2cd269ccc734db` in 37s;
dashboard readback binds that deploy to main and confirms auto publishing, and
the live health endpoint returns OK. Source-bound controlled destinations prove
copy-before-navigation and one-tab phone behavior; no external message was sent.
Local socket/download failures remain historical infrastructure limits. Physical
app handoff and S191 Android release prerequisites remain separate.

### S191 — finish the business-only Android update (DEP-044 / FE-078)

Owner instruction: finish the mobile update after S190. Baseline main
`28723134e555d9f8c4fa3b7203e2d557d46d2fb5`; preserve `com.africmade.app`,
versionCode 4, the admitted signer, standalone Firebase client and API/Auth
targets. This is build/delivery work; no new product behavior or Play submission.

1. [x] Verify the merged source, native identity and missing local build inputs.
   S190 is integrated in PR #59 and its five required PR/main checks passed.
2. [x] Recover the original signer, pinned Firebase client and canonical v3 APK.
   All match the recorded package or signing identity. The key and its
   credentials are stored in protected, ignored files.
3. [x] Freeze exact source/lock/tools and build inputs for the signed successor
   after step 2. The source security portion is qualified under DEP-042:
   - [x] Pin the reviewed URL decoder 0.5.1, enforce its bounded distinct-run
     regression in full-install browser CI, refresh compatible Expo 57 tooling,
     and prove native configuration, export and a zero-finding locked audit.
     PR #69 merged as main `4fda4aa`; all five PR/main quality jobs pass.
   - [x] Investigate PR #69's earlier Android QA stop after product search.
     That fatal exception's cause remains unclassified. Bounded public crash
     classification was added without raw log disclosure; the current PR and
     main Android QA runs pass all screen and persistence checks. Browser
     preview and a QA debug APK do not qualify the signed successor.
   Consumed historical exceptions do not admit new findings.
4. [x] Compile one local AAB, derive the universal APK, and independently inspect
   both against DEP-044 and the v3 predecessor. A failed compilation requires
   diagnosis before a bounded retry; do not weaken release checks.
5. [x] Make the verified APK available and record source/artifact evidence and
   remaining physical-device/push/Play limits.

The signed local release is complete for `74ce74e6`. The AAB and universal APK
are in the protected local release folder and bound to their independent
inspection in traceability. The original Gradle package was blocked before
signing because its JavaScript reused loopback targets from a development
cache. The isolated production repack passed against the exact rebuilt
Hermes bytes and reused the compiled native output. Installed-device testing
was deferred at the owner's request.

The decoder patch remains intact. The compatible Expo57.0.33 refresh and exact
fingerprint0.20.16/minimatch11.0.8 correction pass a clean locked installation,
the full native audit with zero findings, native types, build/configuration and
release-safety tests, and a real Android Hermes export under the separate QA
profile. Fingerprint path/negation/hash compatibility and bounded adversarial
glob tests pass; no advisory exception or audit suppression is used. This is
tooling qualification, not signed-release admission. PR #69 source run
`43641495939` and Android run `43641495941` pass; merged main quality
`43642749440` and Android `43642749393` pass. The latter saves one inquiry in
disposable PostgreSQL with other businesses unchanged and no fatal exception.
The current published health source includes the merged change.
### S190 — business dashboard transport only (FE-078 / BE-066)

Owner instruction 2026-11-13; clean baseline main `5557d5e` (PR #58).

- [x] 1. Inspect web/native/domain/attention paths; define specs and affected master sections.
- [x] 2. remove public entry/composer paths; deny guest transport and old tokens;
  preserve authenticated business workspace, staff history, inquiry lists and tracking.
- [x] 3. Focused UI/API/PostgreSQL regression, production build, localization and
  root/mobile typechecks. CI browser component regressions pass; exact source
  results and captured provider-backed journeys are reviewed in PR #59.
- [ ] Separate visual qualification: full Expo8082/physical Android remains
  unavailable in this workspace; do not claim it from component/browser fixtures.
Connected Chrome cannot reach workspace localhost (connection refused); local
Chromium is blocked by the host socket policy. Pure component and isolated SQL
checks run locally; real browser/UI qualification runs in isolated CI before
merge, with the public production browser review after delivery. This is an
access-removal security change; no preview routing or provider credentials are
widened to bypass the environment boundary. Visual status remains pending.

4. Full gates and current-head reviews: [PR #59](https://github.com/falmata-tech/suqpage-saas/pull/59)
   owns the live check state and source-bound browser decision. Initial failures
   were test-harness expectations/selectors; no check was skipped or weakened.
5. The same PR owns protected integration and automatic Netlify delivery
   readback. Consult its current result before resuming delivery; this board
   does not duplicate an inevitably stale queued/running/merged deployment flag.

Standing authorization applies. No migration, Auth, credential or destructive
change is needed. S189 is integrated in PR #58; earlier pending source labels
are historical and must not restart that work.


### S189 — hands-on comparison and development/deployment housekeeping

Owner instruction, 2026-11-12: use the application, compare implementation with
the specs/checklist, implement housekeeping, verify GitHub/Netlify/Supabase and
prepare automatic Netlify delivery after a GitHub merge. DEP-002 owns readiness
and documentation; DEP-026/DEP-049 own hosting, DEP-029 owns Auth settings, and
BE-065 owns the verified database security correction. Existing Android/Play
work stays visible and is not silently included in a new build approval.

S189 is complete through PR #58 and main `5557d5e`. The owner's standing
instruction removes repeated approval prompts for routine follow-through;
AGENTS.md and DEP-002 retain checks and consequential-operation boundaries.
The original baseline was main `120f480`. Preserve existing provider resources,
customer data, legacy compatibility and prior release evidence.

1. [x] Exercise bounded live public journeys and compare actual behavior with
   current specs. Cover desktop/phone where supported; label untested owner,
   staff, admin, Expo, map-provider and physical-device behavior explicitly.
   Use only synthetic map tiles during automated map review and do not submit
   real inquiries/chats/messages or alter customer records as audit fixtures.
2. [x] Independently inspect exact GitHub, Netlify and Supabase targets. Record
   deployment source, environment isolation, schema ledger, private-media and
   security/health findings without copying secrets or customer content.
3. [x] Specify the automatic delivery contract before implementation. Reconcile
   the earlier complete-artifact/manual release boundary, required GitHub checks,
   preview isolation, native runtime/adapter compatibility, recovery and hosted
   activation. A Git connection alone cannot prove a working deployed build.
4. [x] Reconcile stale current-state documentation and completed checklist steps
   from verified commits/evidence. Keep historical contracts and unresolved
   release/device/provider qualifications separate from present source behavior.
5. [x] Establish available local dependencies and isolated test services, then
   run applicable baseline/focused checks. Record concrete host limitations;
   never substitute production data or fake successful application responses.
6. [x] Implement the accepted delivery/readiness changes and focused security
   corrections, with tests at their owning boundary. Review dependency updates
   individually; retain branches until unique work/artifact lineage is resolved.
7. [x] Review explicit task files and applicable gates; commit only the qualified
   scope. Prepare remote integration and hosted activation with exact target,
   before-state, recovery and existing approval boundaries. Verify actual build,
   publication, routes/assets/runtime and provider state before claiming delivery.
   PR #58 integrated the scoped correction, including the required PostgreSQL
   security regression. All five required PR and post-merge jobs passed, and the
   merge automatically published the verified Netlify build. Exact source,
   workflow, deploy and runtime receipts are in [traceability S189](../specs/TRACEABILITY.md#s189-development-and-deployment-readiness).
8. [x] Update master/specs/traceability/runbooks with verified outcomes, remaining
   access/device limits and the next concrete step. No automatic migration,
   Auth/credential replacement, account cleanup or other-product change belongs
   to routine Git-triggered application deployment.

### S188-H — restore the owner's Market headline on phones

Current step: correct FE-065/FE-070's compact-copy drift before the next web
publication and Android source freeze. The Oct 26 map-first commit introduced
“Find African suppliers.” without a corresponding owner instruction. This is a
presentation-only correction; search, map, API, accounts and inquiry behavior
remain unchanged. Master §§2–3 and FE-065/FE-070 own the visible wording.

1. [x] Trace the introduced wording to its source, spec, translations and tests;
   keep the approved full desktop narrative and existing map-first structure.
2. [x] Restore the approved headline on phone web and Expo; remove the obsolete
   compact wording from authored catalogs and update contract tests.
3. [x] Run focused locale/layout checks, then actual Chrome desktop/phone web and
   Expo Market journeys in English, Amharic and Afaan Oromo, recording the
   source-bound visual decision and map visibility. The corrected layout passes
   3 web, 31 native and 26 locale focused cases; seven installed-Chrome web/Expo
   journeys pass with synthetic tiles, no page errors and no external tile
   requests. The agent visual decision is PASS. At 320px the Amharic phone-web
   map retains 53.5% visible height; installed Android remains separate.
4. [x] Integrate the scoped change: PR #57 merged as main `120f480`; all five
   required main jobs pass in run `40819547526`. The recorded local full check,
   clean web release and 20/20 acceptance remain source-bound historical evidence.
   Web publication and the next signed Android build are separate release steps.

### S188 — finish AfricMade naming before Play submission

Current step: web publication is verified in S189; separate native admission remains. FE-070/BE-059
S188 source identity is integrated through PR #54; PR #56 binds the verified
standalone Expo project and PR #57 restores the approved headline. DEP-049 owns
hosted release order. Signed Android v3 remains held from Play; a new signed
successor, independent inspection and actual device/Play evidence remain open.

1. [x] Inventory tracked text/path and compiled v3 former-name hits;
   distinguish visible current leaks, safe internal names, retained wire/data
   compatibility and historical evidence. [The bounded residual inventory](operations/AFRICMADE-LEGACY-IDENTIFIERS.md)
   records why old bytes remain and who owns each later migration.
2. [x] Fix current web, phone web, Expo, email/notification, metadata, source
   names and assets with focused tests for all affected languages and roles.
   Preserve old installed client, session, tenant, media and provider contracts.
   The source now uses AfricMade for current names, canonical SEO, Android links,
   API target, SMTP Message-ID, and live-looking assets; `showroom-status` accepts
   both reviewed origins during transition. Retired duplicate brand and landing
   files are removed or aliased. Focused brand, naming, mobile link, Auth guard,
   SMTP, status-origin, type and spec checks pass. Hosted values are step 5.
3. [x] Exercise actual Chrome desktop/phone and current Expo tasks and inspect
   metadata/assets; record agent visual review and authoritative outcomes.
   The API-backed city/pin/signup and owner Save/readback journey passed in
   desktop/390px web and Expo with synthetic map tiles (`.local/s158-map-pin-review/verified.json`).
   The corrected Expo heading capture passed all nine Market/Featured/Login
   states across en/am/om (`.local/mobile-primary-headings/verified.json`);
   agent review inspected Market, Featured and Login screenshots. The first
   heading invocation exposed stale test assumptions; those are fixed, not
   counted as a product failure. Installed Android and hosted provider state
   remain separate release gates.
4. [x] Pass source-matched `npm run check`, release and acceptance gates, update
   master/traceability and stage only reviewed task files. Integrate via the
   authorized GitHub workflow and confirm terminal main CI.
   Local complete check, clean web-only release (including provider smoke and
   zero web audit findings), and 20/20 acceptance pass; traceability records
   these as local only. PR #54 merged as main `d6aea16f`, whose tree equals the
   checked branch; all five PR and main CI jobs passed. Hosted release remains
   step 5.
5. [ ] Coordinate any necessary hosted identity changes with exact protected
   plans, then publish and verify `africmade.com` and legacy compatibility.
6. [ ] Under DEP-044 S188, advance the new-package Android code to 4 and replace
   the stale dark Play icon with the current white-background native artwork.
   Prove resolved-config and icon parity before a fresh build review. Prepare
   a new one-artifact advisory exception, compile and independently inspect
   the successor AAB/APK, and only then resume the MarketVision Play listing,
   declarations, screenshots, upload and testing. Version4 config, exact
   white-field icon parity, full check, clean web release and 20/20 acceptance
   pass locally. The first approved v4 attempt stopped before native compilation
   because its old EAS project slug mismatched `africmade`; that exception is
   consumed. The owner-approved standalone `@falmatad/africmade` project is
   independently verified as `1908b4c4-bdf6-4744-b373-8dc6979e54b0`.
   PR #56 merged the verified project binding as main `6e8d084`; the latest
   main `120f480` has five passing required jobs. Binding/old-ID refusal source
   work is complete. Prepare a fresh exact build review only when resumed;
   native compilation, binary inspection and Play upload remain open.


### Delivery documentation reconciliation

Documentation-only follow-up to DEP-049/DEP-044 and S181–S184, isolated on the
published source. Preserve all original gate and browser outcomes; this update
does not authorize another build, provider write or Play operation.

1. [x] Verify the integrated source, terminal PR/main CI and exact web publication
   against the protected receipts; identify stale current-state claims.
2. [x] Reconcile the checklist, master and controlling spec/evidence references
   with the published web state and the separately qualified native build.
3. [x] Record the root operator's terminal v2 build outcome and independent
   composed binary admission; update native status from that evidence only. Keep
   physical-phone, FCM/EAS, push, screenshots and Play gates separate.
4. [x] Validate/review the completed five-file documentation scope: all 226 specs
   and traceability links pass, with no production-source or artifact change.
   Publish this isolated record through the authorized GitHub workflow and retain
   its exact-head PR/main receipts separately from the compiled source identity.

### S181 — map-first home and visitor UX across web/mobile

Implemented UI task from base `88c8b6f`, isolated from the 46 pre-existing root
changes. FE-065 S181 owns the compact home/filter workflow; FE-021 S181 owns safe
earlier group activation. FE-053/FE-049 retain native/localization contracts.
Master §§2, 3, 5, 10, 18 and 19 describe the changed source; final evidence and
delivery qualification remain below. Earlier
S180 phone, FCM and Play dependencies remain open; its v1 APK does not include
this later UI work. Source integration, web delivery and separate version2 static
admission now pass; final documentation and physical/Play qualification remain above.

1. [x] Inspect current web/native layout, cluster activation and controlling
   contracts; record ready acceptance, ownership and the compact-filter tradeoff.
2. [x] Implement the short phone/native heading, full-width larger map, one-row
   search/Filters overview and readable floating attribution on both platforms.
   Preserve wide controls, full desktop/About narrative and active locale meaning.
   - [x] Add the owner's later neutral Market-icon request: use a storefront
     symbol across public web and native navigation, retaining the map icon for
     Business locations. Focused and actual desktop/phone web/Expo navigation
     evidence passes; owner navigation retains the same destination/icon contract.
   - [x] Apply the later business-Page inquiry-list request under FE-054:
     the floating list uses that business's validated saved accent and readable
     foreground on web and native. Preserve cart scope, quantity, inquiry and
     return behavior. Custom colours/contrast/A→B values pass installed-renderer
     and isolated PostgreSQL/DTO tests; four actual web/Expo cases prove default
     palette, A→B cart isolation and return. All 66 active marked local demos lack
     saved accents, so no actual saved-colour pair is claimed or manufactured.
3. [x] Qualify bounded first-safe city grouping at normalized zoom 10–13, named
   singleton footprints and current-scope picker authority without changing data.
   Resolve demonstrated pre-fit circle overlap and dense one-card-capacity name
   crowding with the bounded two-business scroll fallback on both platforms.
4. [x] Run focused geometry, interaction, localization, map/group and type checks;
   verify both local previews use this source and the intended loopback API.
   Retained focused receipts qualify 46 web cases, 30 native layout cases,
   35 shared map cases, 19 native-group cases and two RNWeb picker integrations.
   Root typecheck, homepage, localization and narrative checks pass; both
   previews read the intended local catalogue. The actual Expo review found an
   intrinsic-height defect in the filter overview; its fix passes 24 narrow/
   enlarged installed-RNWeb cases, recorded against the original v5 freeze.
   Actual journeys pass step5. Web focused tests also reproduce and correct the short/enlarged
   canvas collapse, header overflow and truncated selected-language label.
5. [x] Exercise actual Chrome desktop/390px/320px web and Expo search/filter/group/
   Page/product/Back/chat journeys, including empty/error/clear recovery and real
   local readback for disposable fixture writes. Inspect en/am/om and enlarged
   text. Record findings, screenshots, limits and agent visual pass/fail.
   - [x] Resolve the demonstrated 320×420 enlarged-text layout: keep language
     selection/heading visible and let the user scroll to a usable map instead
     of compressing its canvas behind fixed actions. Recheck actual hit targets,
     group/Page/Back and the ordinary-width ratios; retain the failed review.
     V6 Chrome verifies a scrollable 240px canvas, second-card keyboard/focus
     return, 54.89% ordinary 320px map and 69.64% 390px map. V7 gives the full
     selected language name room at 320px; the actual About→footer→Market
     retake passes with the complete selected text and 44px target. The source-
     bound agent visual decision is recorded in traceability. Background GET
     cancellation causes remain unqualified; this is no error-free network claim.
6. [x] Qualify all 78 check stages, web release and all 20 acceptance cases on the
   frozen runtime. Preserve failed full invocations and reuse unchanged passing
   stages; the repaired complete web lifecycle file and affected human-search
   case pass their bounded reruns. Traceability records the composition and
   browser/platform limits; this is not a passing single full-check invocation
   or Android binary qualification.
7. [x] Review/commit only task paths, push and integrate through the authorized
   GitHub workflow; all five required PR/main checks and exact web publication
   pass. The docs-only reconciliation and native admission remain separate above.

### S182 — simpler Featured and public information footer

Later owner requests join the current UI batch without discarding S181. FE-021
S182 and BE-029 control Featured; the footer's owning presentation contract is
FE-070. The reviewed preview evidence retains its original source identities;
the combined delivery runtime is frozen as V8.
No hosted data/configuration change or Play upload is implied by the UI task.
The qualified website is published; separate native static admission also passes.

1. [x] Inspect the reference and current UI/schedule. Record a 20:15–21:45 EAT
   window: at most four 20-minute businesses, two two-minute sponsor mentions and
   three-minute changeovers where a sponsor break does not supply the transition.
   Keep historical manual rows and category eligibility; reject a fifth selection.
2. [x] Simplify web/native Featured to one heading and schedule/status row,
   category selector and timed cards; remove duplicate agenda/intro and automatic
   six-second return to today. Match loading, locales, sponsor and Back behavior.
3. [x] Restructure the reusable information footer: Businesses/listing utility
   links, separate legal links, location and copyright lines. Remove duplicate
   transport CTA; preserve full-height Market/chat and business identity.
4. [x] Run focused schedule/capacity/security, status, locale, card/sponsor/loading,
   footer and type checks. Freeze all S181/S182 runtime inputs together.
   Shared schedule/discovery PostgreSQL fixtures, five status cases, 18 native
   Featured cases, 13 web cases across retained runs, grouped-footer cases and
   both typechecks pass. Actual browser/save/readback evidence remains below.
5. [x] Complete actual desktop/phone web and Expo map/filter/Page/inquiry/transport
   journeys, Featured category/time/Back and two-Page inquiry-accent checks; record
   agent visual decision, real readback and fixture/platform limits.
   Cart and all nine locale/width footer cases pass their scoped visual review;
   the final 320px selected-language correction is separately retested. Real
   admin Save/capacity/readback runs in the disposable-provider acceptance gate.
6. [x] Complete combined local check/release/acceptance qualification. Actual
   admin four-business Save/reload/PostgreSQL readback, automatic reset and staff
   denials pass against the disposable provider. Original failed runs remain
   retained; only the two stale test expectations are repaired.
7. [x] Commit/push/integrate through the authorized GitHub workflow and qualify
   exact web publication. Retain local/remote/browser evidence identities;
   documentation reconciliation and native admission remain separate above.

### S183 — uncropped icon and splash; orange on white

The owner's later native-brand finding joins the active delivery batch. FE-070
S183 controls geometry/appearance; DEP-044 controls the next version2 admission.
Preserve S181/S182 results and failed gate attempts. No new mark or font is needed.

1. [x] Inspect approved sources, current derivatives and retained S180 APK
   resources. The wide system-splash wordmark and oversized adaptive/themed art
   cross Android's safe circles; transparent-corner checks missed the defect.
   Record current-vs-installed limits and the owner's white-background choice.
2. [x] Add failing mask-bound regressions; correct the existing generator/config
   for padded orange-on-white launcher/splash and safe monochrome placement.
   Align installed-web/touch icons with fresh canonical URLs; preserve clear
   transparent favicon, full wordmarks, email art and compatibility aliases.
   Advance native code to2 and verify actual configuration overrides stale1.
3. [x] Exercise the actual installed splash plugin's resource generation, all
   density/mask checks and actual Chrome preview/header review. Record agent
   visual decision and physical Android limits; no routine owner visual pause.
   Seven brand tests, five installed-plugin density outputs, PWA/worker/metadata
   checks and Chrome mask previews pass. Header artwork bytes are unchanged;
   original header evidence is reused. No installed v2 launcher/splash is claimed.
4. [x] Freeze and qualify the combined final inputs: V8 contains 1,386 runtime
   inputs; final gate-code V12 contains 1,836 inputs after the test repairs and
   S184 harness corrections. All78
   check stages, web release (including real local HTTP smoke) and 20 acceptance
   cases are qualified with source-matched composition. The three failed full
   check attempts and first acceptance failure remain retained. Fresh locked
   native audit still reports 6 high findings; the 1,712-module offline export
   excludes their two root advisory packages and is not a binary/security waiver.
5. [x] Commit/push/integrate through the GitHub workflow and publish the exact
   qualified web artifact; terminal required PR/main checks and independent
   public readback pass. Retain the prior recoverable deploy.
6. [x] Prepare the exact source-bound version2 build review and obtain the fresh
   one-artifact advisory exception. The root operator's single local compilation
   succeeds in 3015.354s; the exception is consumed, with no automatic retry.
7. [x] Qualify the resulting AAB/APK against source, canonical v1, upgrade policy,
   signer/Firebase/Hermes, alignment, permissions and actual compiled artwork.
   Composed static admission passes; failed inspection invocations and missing
   per-row numeric-prefix metrics remain explicit in traceability.
8. [ ] Qualify installed-phone workflows, launcher/splash, screenshots, FCM/EAS/
   push, 16-KB device runtime and Play listing/submission separately. A local
   static pass and owner-accessible APK do not start Play's testing clock.

### S184 — diagnose the repeated CI provider-startup failure

PR48 originally pushed `ae307dc`; core/container/dependency/postgres pass. Browser
run40368352333 and its one controlled retry fail during disposable Supabase
startup before any application test. The exact cause remains unknown; retain
both failed attempts. The diagnostic and TCP-readiness corrections are now
integrated; all five required PR/main jobs pass. DEP-027
owns the narrow diagnostic contract; production V8 and native 383 inputs stay
frozen. No additional blind retry or weakened readiness gate is authorized.

1. [x] Inspect both primary job logs and classify the recurrence as acceptance
   infrastructure startup, with its underlying cause unproven.
2. [x] Record the ready fixed-indicator/no-raw-output contract and unchanged
   master/privacy/readiness boundaries before changing the harness.
3. [x] Add the fixed-shape safe summary and actual inert failure-path regression.
   Bounded head/tail inspection recognizes late errors and ignores the excluded
   middle; hostile/secret output never enters the summary. All11 readiness cases,
   actual runner failure/cleanup, explicit three-script static binding and
   workflow checks pass. Runtime V8 and native 383 inputs remain identical.
4. [x] Review/stage only this CI correction, commit/push without rewriting the
   published task commit, and inspect new exact-head CI. Use actual indicators
   to resolve a demonstrated startup cause; keep unknown causes explicit.
   - [x] Push the diagnostic-only correction as `3f75b1b`; new run40375102141
     exposes a separate core operations first-query disconnect after socket
     readiness. Browser startup remains under observation, with no further rerun.
   - [x] Verify the installed PostgreSQL image's temporary socket-only server.
     A read-only two-second initialization fixture reproduces the exact CI
     disconnect with the old probe. Explicit container-loopback TCP readiness
     passes every archive/restore assertion in 11.82s; the 30×500ms wait, target
     isolation and cleanup remain intact. Both public-script static checks pass.
   - [x] Commit/push the scoped operations correction and inspect exact-head
     PR run40379361447 and merged-main run40381053204: all five required jobs pass.
     The earlier Supabase-startup failures remain unexplained; later success does
     not establish their root cause.
5. [x] Resume S183 web delivery after terminal PR/main qualification and reuse
   unchanged product evidence. The website is published and the separately
   approved signed v2 build passes composed static admission. Physical/FCM/Play
   qualification remains open; no further build is authorized.

### S172 — AfricMade presentation and business-sourcing launch

Owner direction: use the AfricMade name across web and native, retaining the
current palette and typography. Celebrate African production and business
sourcing without imposing origin restrictions or claiming universal coverage.
Welcome individual and business buyers in the same browse-and-enquire flow,
with African-made goods and their suppliers as the main story. Keep all
demos and current workflows. Deploy the finished site on the temporary
`mirtpage.com` domain; create a signed local Android artifact. A new Play app and
managed-service names come later. FE-070, FE-049, BE-059 and DEP-051 control
this work; master §§1–4, 10, 15, 18 and 22–23 need current-state reconciliation.

1. [x] Read the owner's revised brief as product notes; inventory source/asset,
   locale, protocol and release boundaries. Root checkout is dirty and preserved;
   work is isolated from cached `origin/main` on the S172 task branch.
2. [x] Integrate the owner-supplied AfricMade light/dark PNG artwork and derive
   the icon in the existing palette/font. The owner supplied the final artwork on
   2026-10-23; rejected drafts are not release assets. Verify exact-source
   derivatives, small icons and dark/light contexts before checking this item.
   The exact source hash, generated derivative and Chrome header inspection are
   recorded in `.local/africmade-s172-visual-decision.md`.
3. [x] Re-author compact Market/About/buyer/supplier/enquiry copy and all authored
   identity surfaces in English, Amharic and Afaan Oromo. Preserve demo records,
   external contact choices, SharedTrucks identity and stable IDs. Make one-item
   and business orders both legible without another field or step; update focused
   tests with changed labels in the same pass.
4. [x] Render all icon, splash, PWA, email and notification asset variants from
   the approved source; verify exact visual identity at small and large sizes.
   The native splash uses the generated mark through Expo's splash plugin; physical
   Android rendering still needs the signed-build/device check in step 8.
5. [x] Run focused tests and actual Chrome desktop/phone web plus Expo task
   journeys, record agent visual pass/fail and any intentional platform limits.
   Verify real API outcomes where a workflow writes data. Use the owner's latest
   compact Market copy: “Discover what Africa makes.” / “Explore product
   showrooms from farms, factories and artisans without sifting through their
   social media posts.” Check the English, Amharic and Afaan Oromo renderings
   in both web and native before freezing the source for full gates. The nine
   English/Amharic/Afaan Oromo desktop/phone/Expo copy states pass in
   `.local/africmade-copy-review/result.json`; S173 owner/product save and
   readback receipts are linked below. Agent visual review passed.
6. [ ] Run `npm run check`, `npm run release:web`, and relevant acceptance/native
   gates on the frozen source. Reconcile master, traceability and docs with
   verified behavior. Commit only task paths and qualify PR/CI to current head.
   Isolated `release:web` passes. Local `check` reached 457/459 UI cases;
   both stale expectations passed focused retests and all 37 later commands
   passed. Browser acceptance has 20/20 passing cases across the initial run
   and focused corrections; the video fixture's disposable cleanup was fixed.
   CI must still pass the complete gate on the final commit.
7. [ ] Publish the exact admitted web artifact to the existing Netlify site and
   verify live routes/assets; retain the previous deploy for recovery.
8. [ ] Run fresh Android audit, build one locally signed AAB and derived APK,
   inspect package/artwork/signature, and report physical/Play checks separately.

### S176 — AfricMade icon and brand-asset fallback audit

The owner supplied replacement paired maker-and-cube artwork on 2026-10-24.
Regenerate every derivative and rerun the source-matched checks; the earlier
profile-only captures and build do not qualify this identity. Use the light
variant on white and the dark variant on charcoal, while preserving existing
merchant logos and release compatibility identifiers.

User request: ensure no active favicon, PWA, native or saved legacy platform
asset can still show a SuqPage or MirtPage mark, and make the approved
AfricMade icon/wordmark clearly readable on web, phone and splash. FE-070
controls the behavior;
merchant logos and stable protocol IDs remain untouched. This is a follow-up
to the finished S172 Android artifact; the new artwork needs a later signed build.

1. [x] Inventory configured asset references, generated files and legacy public
   URLs. The current metadata/manifest/native config use AfricMade, but live
   `/favicon.png` and generic `/pwa/*` paths still serve former artwork;
   `/favicon.ico` and root `/apple-touch-icon.png` return an HTML fallback.
2. [x] Generate high-contrast current and legacy platform icons from the
   approved source, enlarge the wordmark at web/native entry points and splash,
   retire old generators that could recreate former artwork, and add a
   source-bound drift check. Do not change merchant-provided logos.
3. [x] Verify all affected sizes/URLs and current web/native configuration with
   focused tests and actual Chrome desktop/phone and Expo preview; review the
   resulting visuals as agent under DEP-002. Run applicable release gates on the
   final source. Keep synthetic map tiles in automated browser checks.
4. [ ] Commit task files only, qualify GitHub checks, publish the web update if
   admitted, then rebuild one locally signed Android artifact from the same
   integrated source and verify its binary. The earlier v4 APK is a baseline,
   not the final resized-brand build; Play and managed names remain separate.

Footprint audit: no tracked review screenshots are shipped from `public/` or
mobile assets; ignored `.local` captures are test evidence. The 31 MB seed-media
directory contains on-demand demo content, so deleting it without reference and
visual checks would break examples. The v4 universal test APK is 155 MB because
it contains four CPU architectures; its Play AAB is 94 MB and device delivery
must be measured after the final bundle is built. Current aliases are cached
fallbacks, not eager page downloads. The observed Expo map-module error comes
from linked worktree dependencies during preview; native/header visual evidence
is limited to the rendered header until the final integrated build runs.

S176 final identity evidence: both owner-supplied maker-and-cube PNGs are hash-
bound. Canonical v2 URLs and every saved legacy platform asset regenerate from
them; focused icon/PWA/notification and four FE-070 derivative tests pass. Actual
Chrome navigates home, Featured, login, dashboard entry, showroom and product,
including reload and 1440/390/320px headers. At 320px, English, Amharic and
Afaan Oromo leave at least 12px between the wordmark and language control;
Expo at the same source/API shows AfricMade without an old public brand label.
Synthetic map tiles guard those browser captures. The 459-test workflow UI suite,
all 78 `check` subcommands and the clean web-only release stages pass by
source-matched prefix/focused-fix/suffix evidence; the first composite runs
stopped at a missing native test mock and then an isolated fixture URL, both
corrected without changing product behavior. The final web wordmark is 142 KB
instead of the prior 323 KB. Remote CI, publication and a new signed mobile
artifact remain pending.

### S177 — minimal AfricMade showroom identity

The owner replaced the maker-and-cube logo with paired minimal showroom PNGs on
2026-10-24 and requested a clean GitHub integration, web publication and new
locally signed Android build. FE-070/DEP-051 control this presentation-only
change. Keep the existing palette, website domain, package/signing identity,
merchant logos, database, Auth and product behavior. The prior v5 Android bundle
and web deploy remain recoverable baselines, not evidence for this artwork.
The owner then requested a transparent orange browser favicon, the Market
explanation beneath its headline, a new supplier/production-capacity narrative,
visitor-facing “Page” vocabulary, a stronger About page, a shorter headline
without “workshops,” and modest white space around the header wordmark. Revise the existing
FE-070 copy and all active-language surfaces before visual and release gates.
The latest phone review also requests full-width compact Market tabs and
shorter search/filter chrome (FE-021), plus a SharedTrucks website link on the
waiting/active chat profile (FE-076). Include these in the same cross-platform
browser pass before release gates.
Show the owner-specified Jigjiga, Somali Region, Ethiopia location and
MarketVision Technology copyright in the public About footer on web and native
(FE-070), without renaming the product or merchant pages.

1. [x] Hash and retain the two supplied sources; update FE-070 and the asset
   generator before changing production references. Derive versioned canonical
   web/email/PWA/mobile assets and replace every legacy platform fallback.
2. [x] Test the generated assets and metadata, inspect tab-sized icon and splash,
   audit public Page wording and About, and use actual Chrome at desktop/phone
   web plus Expo preview. Record agent
   visual pass/fail and distinct platform limits. Agent visual pass: installed
   Chrome checked 27 desktop/phone web brand states in English, Amharic and
   Afaan Oromo, including the About footer
   (`.local/s177-brand-review/web-final-v3/verified.json`); Chrome checked
   the compact Market and About footer in the Expo preview at 320/390px
   (`.local/s177-brand-review/compact-market/verified.json`). The map used
   synthetic tiles. Focused provider-link URL checks and installed RNWeb chat
   layouts pass, including long Afaan Oromo (`.local/s177-brand-review/native-chat-om-390.png`).
   The isolated browser fixture rendered the waiting link but its external-click
   follow-through was not established; physical Android and the live deployed
   artifact remain separate release checks.
3. [x] Run the source-matched local checks and release gates, reconcile master and
   traceability, then commit only this task's paths. Push a typed PR, qualify all
   required CI checks and merge to the default branch without touching unrelated
   edits. Local S177 evidence: all `npm run check` stages pass by source-matched
   composite evidence after two UI harness corrections, and the clean web-only
   production build, output-trace check, release tail and provider HTTP smoke
   pass (the smoke needed one bounded retry after local PostgreSQL timed out).
   Full acceptance passed 18/20; the delayed-search case passed on a focused
   rerun. The owner/staff workflow first found a stale “showroom” test label,
   then reached an action while the disposable fixture was slow. Its later
   local-only run also timed out during an initial loading navigation. The
   unchanged save outcome remains unverified on this source. Do not describe
   the full local acceptance command as passed. The required current-head
   GitHub browser job passed, and PR #41 was squash-merged as
   `888ca451cba48753935a5e5d72339e3e9ed8d233` with the same tree as the
   approved source; all five post-merge jobs passed in run `40157701773`.
4. [x] Publish the exact approved web artifact from the integrated tree and verify
   live routes, metadata and canonical/legacy asset bytes; retain the prior deploy.
   Netlify published deploy `6add7d62c83b53564aa5b8b2` to `mirtpage.com`
   from that tree. Independent readback returned 200 for 14 routes, including
   favicon, manifest, current wordmark, PWA icons, legacy brand alias and health;
   desktop/phone Chrome checked Market, About, Featured and Login without page
   errors. The prior deploy `6adcecea7e508db2bb2e0920` remains recoverable.
   Protected receipts: `.local/s177-brand-review/web-production-result.json`,
   `web-live-readback.json` and `live-chrome/result.json`.
5. [x] Admit one new locally signed AAB and derived APK under DEP-044, verify
   package/version/signature/assets/alignment, and report Play/device status
   separately. The one approved local compilation produced AfricMade version 6
   from merged commit `888ca451`, package `com.mirtpage.app`, with the retained
   signer. AAB SHA-256 `4570fba3f761107e8105868ba46a9f49ba0e0b93ccf6d0ea8d52a61401b00441`;
   derived APK SHA-256 `c26c1d7abbe1f9ccb8331cc7c0675d977f48e43bc9dcc1d05574dfbc69500811`.
   Bundle validity, label, API 36, previous-v5 update compatibility, new launcher/
   splash/notification assets, blocked-permission absence, 16-KB ZIP/bundle
   alignment and all 50 64-bit ELF load alignments pass. Protected artifacts and
   receipts are in `.local/africmade-s177-native-v6/`; focused static receipt is
   `.local/s177-brand-review/native-v6-inspection.json`. Physical Android,
   notification delivery, Play upload and Play signing remain unverified.

### S178 — AfricMade Google Play listing preparation

DEP-044 controls the successor listing. This is a draft-only task until the exact
package/app record, admitted Android artifact, real native screenshots and
current Console declarations are verified. Preserve the historical Suqpage Play
tracks and do not treat a local bundle as an uploaded release.

1. [x] Draft concise English and supported localized listing text from the
   current AfricMade capabilities; validate field lengths and avoid checkout,
   verified-stock or guaranteed-delivery claims. English and Amharic drafts fit
   the 30/80/4,000 limits in `docs/play-store/africmade/listing-draft.json`;
   the Amharic text still needs in-context language review before entry. Afaan
   Oromo is an active app language, but is not listed as a Play listing locale
   in the current official language list; do not pass it off as uploaded copy.
2. [ ] Inspect the signed native artifact and capture real, privacy-reviewed
   phone screenshots; derive a new feature graphic and Play icon from the
   owner-approved minimal artwork. Verify Google's actual media constraints.
   The signed v6 binary passed static inspection and the 512px/99 KB Play icon
   candidate is prepared; a connected phone and real capture are still needed.
3. [ ] Resolve the exact package and Play app record, then review current Console
   fields, declarations and test-track state before any proposed write. The owner
   selected new `com.africmade.app` on 2026-10-25; S179 owns its registration,
   artifact and separate Play record. The existing v6 bundle cannot be uploaded
   to that new app. MarketVision readback now verifies the saved new name/package,
   Draft state, Free pricing and App type. Category is unselected; the default
   listing entry is identified but unopened, and declarations remain unfinished.
4. [ ] Separately qualify any upload/review request and verify the resulting
   provider state. Physical-device behavior and tester enrollment remain
   independent evidence.

### S180 — standalone AfricMade Firebase project

Dependency: DEP-044 S180 and DEP-049's separate app-record boundaries. Current:
the standalone Firebase project, Android registration and authentic client are
independently verified and pinned in source. Source integration, required CI and
the exact web publication with public App Links readback pass. Step 5.1's exact
owner exception was consumed by step 5.2's one successful local compilation;
the resulting version 1 AAB and derived APK pass independent static inspection.
S179's one-build approval remains unused; its old-project plan is superseded.
Resume step 5.2's physical-phone workflows and screenshots. DEP-044 owns the
exact registration/client identity and permission/FCM limitations; traceability
owns exact artifacts and evidence.

1. [x] Record the changed project decision, isolate from current main, preserve
   unrelated work and the old registration, and define target/failure scenarios.
   Reconcile the master introduction and runtime identity statements with the
   independently verified binding while preserving unfinished delivery gates.
2. [x] Verify owner account and absence of an existing intended project; create
   the separate AfricMade project on Spark without billing or optional Analytics/
   AI integrations. Read back its actual ID/number and preserve protected evidence.
3. [x] Register `com.africmade.app`, add both existing signer fingerprints, reload
   and download its matching client; assess FCM/EAS credential dependencies.
   Both fingerprints and the authentic client are verified after reload; a
   public client does not configure the separate sender credential. FCM/EAS
   binding and actual push delivery remain unverified.
4. [x] Update release policy and project-dependent fixtures, prove old-project
   rejection and new-client acceptance, run applicable gates, review and commit
   only task files, then qualify PR/main CI.
   Source policy, profile pins, authentic-client rejection/admission, actual Expo
   configuration and Hermes export pass. FE-065 / FE-042 S25 readiness and phone
   label corrections pass focused tests, actual Chrome/local-API journeys and
   agent/parent visual review. All 78 local check stages, 467 workflow-UI cases,
   the web release gate and 20 acceptance journeys are qualified. Failed local
   invocations and PR #45's original browser failure remain preserved; the
   literal failed `npm run check` is not reported as passing. PR #45 is merged,
   all required PR/main CI passes, and the exact guarded Netlify publication
   passes independent route/image readback. The public App Links body includes
   `com.africmade.app` plus all three old packages and the retained signer.
   [Traceability E10](../specs/TRACEABILITY.md#current-release-evidence) owns exact
   source, artifact, CI and publication evidence. Native/Expo SSR and installed
   device behavior are unclaimed by this web correction.
5. [ ] Qualify phone workflows/screenshots, FCM delivery and Play steps separately
   after the inspected local build. Its exact one-build exception is now
   consumed; do not compile again or execute the superseded S179 build plan.
   Ordered dependencies:
   1. [x] Obtain the required owner advisory exception for the already-prepared
      exact native plan/review linked in traceability before compilation. The
      exact approval covers one local compilation, without automatic retry,
      Play upload, credential creation or hosted configuration changes.
   2. [ ] Build the admitted artifact once, independently inspect its package,
      version, signer, permissions and binary alignment, then qualify installed
      phone workflows and capture privacy-reviewed native listing screenshots.
      Current: the one bounded local build succeeded from source `36e6b1f`,
      producing version 1 AAB and derived APK. Independent static inspection
      passes; installed-device behavior and screenshots remain pending.
   3. [ ] Separately configure and verify the new-project FCM sender and
      package-specific EAS credential binding through the authorized recoverable
      workflow; prove actual real-device push delivery.
   4. [ ] Finish the saved draft's category, listing and current declarations;
      qualify any requested upload/review and verify actual Play testing and
      enrollment independently of local build success.
   Every Play Console session must select the MarketVision Google account and
   independently verify the MarketVision developer account/ID first, following
   the owner's standing instruction in `docs/GOOGLE-PLAY-RELEASE.md`.
6. [x] Independently verify the owner's completed retirement of the exact old
   SuqPage Play app in MarketVision. Google confirms that the app is deleted and
   recoverable until **November 1, 2026**; it exposes no precise deadline time.
   Protected readback:
   `.local/africmade-firebase-s180/play-listing-prep/suqpage-deletion-verified.json`.
   The owner completed deletion; the agent submitted neither deletion nor
   recovery and read no private transaction-ID input. Other apps, Firebase and
   application data remain unchanged. This retirement does not qualify the new
   AfricMade app, artifact or testing history.

### S179 — new AfricMade Android package and app record

Dependency: DEP-044's new-package scenarios and DEP-049's separate app-record
guard. Active step: pin the verified Firebase registration/client, qualify the
updated source and prepare a fresh one-build advisory review. The approved
Firebase app registration is complete; no new native build or Play write/upload
has occurred. Preserve the released web artifact and existing Suqpage/MirtPage apps.

1. [x] Record the owner's `com.africmade.app` selection, inspect existing build,
   Firebase, app-link, signing and Play contracts, and isolate the task on a
   branch from current main. Official Play/Firebase guidance confirms package
   identity is permanent and the Firebase Android client must match it.
2. [x] Update package/scheme configuration and negative tests without weakening
   hosted-target, Firebase, signer, notification, app-link or privacy guards.
   The actual Expo config resolves to AfricMade / `com.africmade.app` /
   `africmade` / version code 1. The final-source `npm run check` passes all
   stages, including 459 browser-workflow cases; clean-install `release:web`
   passes with zero dependency findings and a real local provider smoke.
   Registration IDs/bytes are now verified; updated source qualification,
   integration and artifact admission remain separate gates.
3. [x] Independently verify the exact Firebase project/account and register the
   new Android app; retain provider before/after evidence and its authentic
   downloaded client file. Add the exact new-package app-link association after
   certificate verification, preserving existing associations. Qualify any web
   publication separately. Normal Chrome readback confirms the owner session,
   project `suqpage` / `588262779708`, existing old-package records and absent
   new package. Android SDK independently verified the existing upload signer;
   the new association is local only. The initial automatic approval rejection
   made no write. The owner subsequently approved exact review `f92a78d5…af993`;
   the one new app and both fingerprints are saved and independently read back
   after reload. The authentic client matches the exact new app; its bytes are
   unchanged by the fingerprint additions. DEP-044 owns the app ID/client hash;
   protected readback is `.local/africmade-package-s179/firebase/verified.json`.
4. [ ] Superseded by S180 before compilation: a fresh source-bound audit and
   exact one-build review were prepared and approved, but the owner then selected
   a standalone Firebase project. Preserve the unused plan; do not execute it.
   S180 owns the replacement build, binary inspection and actual native tasks.
   Do not reuse S177's consumed v6 build exception.
5. [ ] Create/verify the separate AfricMade Play app and current declarations,
   capture privacy-reviewed screenshots from the new admitted APK, finish
   localized listing/media, and separately qualify upload and testing.

### S173 — visible product facts for B2C and B2B buyers

Dependency: FE-041 S173 and BE-014 S173 define the order-size contract; S172
artwork/release remains separate. Active step: implement the additive catalog
field and owner editors after spec readiness. Product facts are merchant
declarations; do not infer them for existing products or add inquiry questions.

1. [x] Audit current web/native owner editors, canonical fields, projection and
   buyer pages. Owner facts are hidden or preserved by current simplified upkeep.
2. [x] Add a compatible order-size field and preserve historical snapshots and
   omitted fields under the tenant/version lock; add negative-path tests.
   Local schema 80, updater/action, revision, mobile API and type checks pass;
   no hosted schema change has been made.
3. [x] Expose owner facts and order-size choice on web/native; show entered facts
   prominently on buyer product pages without changing inquiry steps.
4. [x] Run focused tests and agent-led Chrome desktop/phone/Expo journeys with
   authoritative save/readback and localization review; record visual decision.
   Visitor and owner receipts are in `.local/africmade-s173-review/receipt.json`
   and `.local/africmade-s173-owner-review/receipt.json`; owner fixture restored.
5. [ ] Run full/release gates on frozen source, qualify migration and deployment
   as part of S172, then reconcile master/traceability.

Current dependency: hosted schema 80, GitHub CI, web publication and the
signed Android artifact. The approved owner artwork is integrated. Fresh
read-only GitHub verification on 2026-10-24 confirms remote `main` at
`3cb29e7`, matching the S172 branch base.

### S185 — CargoChatter chat presentation and timer stability

Dependency: FE-019 S185 and existing FE-076/FE-053 web/native transport chat;
no managed-service adapter or hosted write is in scope. Current step: 5.

1. [x] Inspect CargoChatter's public demo and record source limits, current
   transport screens and the countdown reset cause; specify the visual and
   cross-platform acceptance in FE-019.
2. [x] Keep the existing chat workflow, align intake/conversation/callback on
   web and Expo, add the localized CargoChatter footer, and make the server-time
   countdown non-increasing within one conversation.
3. [x] Run focused clock, UI and localization tests. Exercise visitor and owner
   entry, wait, refresh, reply/exit and callback in Chrome 1440/390 and Expo;
   self-review screenshots and record authoritative outcomes/limits. The
   S185 clock and owner-focused tests pass. Real local web and Expo guest
   Start → End → new-request readbacks passed; owner Chrome controller tests
   pass. The protected `.local/s185-review/` shows desktop/phone intake and
   wait, phone callback, 320px Amharic/Afaan Oromo scroll clearance, and Expo
   previews. Chrome was run headless; installed Android was not exercised.
4. [x] Run the applicable full gates and update master/traceability. The
   source-matched `npm run check`, clean-install `npm run release:web` and
   `npm run test:acceptance` (20/20) pass. The all-target release command
   reached only its production audit and stopped on four existing high
   `node-forge`/`zod` mobile-toolchain reports; this is not a web gate pass.
5. [x] Commit only task files. Remote publication and managed-service
   integration are separate work; no hosted write or Android artifact was
   authorized by S185.

### S186 — publish the qualified S185 website and identify the Android install file

Dependency: FE-019 S185, DEP-049 publication and DEP-044 native admission.

1. [x] Merge qualified PR #50 and verify all five required post-merge main CI
   jobs on `08999f3`; the merged tree matches the locally checked PR head.
2. [x] Pass the source-matched web release gate, inspect the complete Netlify
   artifact and actual isolated Linux server import, and preserve the four
   Android App Links entries.
3. [x] Publish one exact production-context website artifact as deploy
   `6ae0a7fb4ccd545c7dd13f55`, then independently read back the provider,
   environment fingerprint and 29 live routes/assets. The previous ready deploy
   remains recoverable.
4. [x] Open the deployed transport chat in installed Chrome at desktop and
   390px. The settled intake form and CargoChatter credit render, close/reopen
   works, and the read-only check reports no page or application request errors.
   The initial phone screenshot was captured during loading; the settled follow-up
   is the visual evidence. Map tiles used the synthetic fixture.
5. [x] Identify the signed `com.africmade.app` versionCode 2 universal APK and
   disclose that it was compiled from `75092ef`, before S185. No new native
   compilation, Play upload or physical Android check occurred in S186.

Traceability E14 owns exact receipts and remaining hosted/device limits.

### S187 — signed Android successor for the current chat

Dependency: FE-019 S185, DEP-044 S187, merged main `16f2d9f5` and canonical
same-package v2 APK. Static build admission is complete; physical phone and
Play qualification remain under R05 and DEP-044. No hosted or Play write occurred.

1. [x] Advance and test resolved Android `versionCode` to 3 for every admitted
   profile while preserving package, signer, Firebase client, API/Auth targets,
   App Links, artwork and version name. S185 web/Expo chat source parity and
   retained phone preview are reviewed; focused config/media, native typecheck,
   five timer tests and the full source `npm run check` pass. A clean install
   exposed an undeclared Xcode UUID import and mobile CSS type declaration;
   these are fixed without changing app behavior.
2. [x] Freeze the exact source/lock/assets and run focused, release, acceptance,
   config, audit and Hermes/runtime inventory checks. Bind five green integrated
   main CI jobs before compilation; retain any failed gate honestly.
   - [x] PR #52 browser CI failed twice before tests at disposable Supabase
     startup. Classify the image-pull/registry subtype with a private-safe,
     fixed-indicator DEP-027 correction and rerun the changed exact head. Keep
     the other four passing jobs and local 20/20 acceptance evidence distinct.
   - [x] Exact-head run 40562411981 identified image-pull rate limiting before
     tests. Run 40566014452 then supplied fixed
     `image_pull_rate_limited` and `registry_ghcr_reference` indicators. This
     identifies the registry reference, not an independently proven registry
     response body; both attempts remain failed.
   - [x] The first DEP-027 S187 correction added browser-only `packages: read`
     and ephemeral GHCR login/logout; local workflow, binding, YAML and spec
     checks passed. Exact-head run 40570983404 proved login and logout worked,
     but the same `image_pull_rate_limited` and `registry_ghcr_reference` fixed
     indicators accompanied failure before tests.
     That attempted correction is superseded, not a passing browser gate.
   - [x] Replace the ineffective GHCR authentication and package grant with a
     browser-acceptance-step-only `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io`
     override. Keep default `contents: read`, required acceptance and nonzero
     failure. The focused workflow contract rejects reintroduced login,
     permission and bypass; public-script binding, workflow, YAML and spec
     checks pass locally. No native build or provider configuration change
     belongs to this step.
   - [x] The final PR head `106468e6` and merged main `16f2d9f5` have the same
     tree. All five required jobs passed on PR run `40572119857` and main run
     `40574306092`. The disposable full local check and clean web release passed;
     the failed local web-install and missing-DB-URL attempts remain retained.
3. [x] Prepare a one-artifact review with previous v2 comparison, expiry, output
   names, bounded compilation and exact locked-audit findings. Obtain the fresh
   DEP-044 owner exception if the native audit fails. An earlier exception is
   consumed and does not cover this v3 artifact. The owner approved exact digest
   `91e90833…791710` and its four-high advisory exception for this one build.
4. [x] Compile one local signed AAB, derive its universal APK, and independently
   inspect identity, signing, SDK, private data, resource masks, native alignment,
   runtime and version lineage. One compilation succeeded without retry. Static
   inspection verifies 35 unchanged compiled brand resources against the reviewed
   v2 and equality of 31 AAB/APK brand rasters; no physical artwork claim.
   Protected receipts are under `.local/africmade-s187-native-v3/evidence/`.
5. [x] Report the installable
   `.local/africmade-s187-native-v3/AfricMade-v3-universal.apk`, SHA-256
   `96dfb15f55fd50c3f0fc69a179687ac4006f07b78759cb70e74865bfe17f2d5c`.
   Real Android, push, managed CargoChatter and Play outcomes remain separate.

### S174 — Transport live-agent countdown and provider follow-up

FE-019 S174 is the controlling visitor/owner contract; the 2:00 staff overdue
alert and 3:30 server handoff remain unchanged. Complete this in the same
AfricMade web/native release source, with active-language copy and actual Chrome
web/Expo review.

1. [x] Record the owner-requested countdown, deadline copy, provider-name and
   try-later behavior in FE-019 before implementation.
2. [x] Implement shared remaining-time formatting and localized web/native
   waiting and callback states without new polling or backend timers.
3. [ ] Prove 0:00/2:00/3:29/3:30, Join/reply, refresh, callback submission and
   try-later paths in focused tests and actual desktop/phone web and Expo.
4. [ ] Include the qualified change in S172 release gates and delivery.

### S171 — browser acceptance map selector (current CI harness defect)

PR #38 run `40026235155` passed core, container, dependency and PostgreSQL but
failed one FE-065 acceptance assertion. Its unscoped map-count locator matched
the rendered Leaflet map and an inactive zero-count map node. The captured phone
screen shows visible business markers; this is a test-target ambiguity, not
evidence that the user-facing map is empty. Preserve that failed run.

1. [x] Classify the failure from the CI trace and captured screen; do not change
   discovery behavior or weaken the positive-marker assertion.
2. [x] Scope the three marker-count assertions to the visible accessible map,
   then run the focused FE-065 acceptance journey. The one-journey production-
   mode Chrome run passes against disposable local PostgreSQL/Supabase.
3. [ ] Push the isolated test correction and require all five current-head PR
   checks before merging the release record into `main`.

### S161 — Shipment record terminology and future party access

Owner direction: use **Shipment records** for the recipient's list and
**Shipment record** for one arranged journey. Show the selected logistics
company's identity. Future records identify shipper and receiver as a published
MirtPage business or custom party; each selected email verifies separately for
read-only access to that one record. Use a business's published contact email as
the default, never its private sign-in/notification email. No discount is
automatic; any offer belongs to the logistics provider. Current transport chats
continue to MirtPage's internal staff.

- [x] Record the product direction and security boundary in draft FE-077/BE-064.
- [x] Update current web, mobile web and Expo labels/copy to Shipment record(s),
  keeping technical `/tracking` routes and API names stable. The supplied
  SharedTrucks Logistics wordmark, including its name, renders on list and detail.
- [ ] Run focused localization/UI tests and actual Chrome/Expo review of the
  recipient list, record detail and staff workspace. Capture desktop/phone states
  and record an agent visual pass/fail decision before complete release checks.
- [ ] Keep FE-077/BE-064 draft-only until an explicitly scheduled multi-party
  shipment milestone. Before implementation, qualify additive grant storage,
  per-party verification/revocation, contact snapshots and rollback. Do not alter
  live data or add provider-owned routing under this task.

Root owns integration, source freeze, shared files, Git/CI and hosted operations.
Use bounded agents for independent work; do not replace earlier open requests.
A checked task requires its named evidence. Keep **implemented**, **tested**,
**visually approved** and **deployed** separate; an older approval only covers its
reviewed scope. Resume at the first unmet dependency.

### V01 — Retire this repository’s Vercel publishing connection

Owner request: remove Vercel from MirtPage. DEP-002/DEP-023/DEP-026 control this
one-time retirement; Netlify remains the production host. This docs-only task is
isolated from R02 and does not change application or native artifacts.

- [x] Inventory the exact repository connection and active instructions. The
  Vercel GitHub App publishes previews for `falmata-tech/suqpage-saas`; its status
  points to project `falmata-ds-projects/mirtpage`. No tracked Vercel hosting
  configuration, direct package dependency or npm deployment command was found.
- [x] Correct current hosting instructions, mark the old DEP-023 topology
  historical/superseded, and retain immutable IDs, prior evidence, portable
  framework dependencies and `.vercel` privacy exclusions.
- [x] Focused L0 checks pass: 219 specs/ADRs, existing workflow plus 14 static
  checker regressions, five selected script checks, 688 local destinations/anchors
  and whitespace. The two template placeholders were excluded after a retained
  first coverage-harness failure; no application or managed failure was hidden.
- [x] Root reviewed the exact nine-file docs-only diff and managed-result update.
  Visual approval is inapplicable; no build or CI rerun belongs to this L0 patch.
- [x] Commit/push the reviewed nine-file scope as `3c1b5391ce12deb8565bde4a44e8aca31710f783`
  on `docs/dep-002-retire-vercel`; unrelated work and artifact refs are preserved.
- [x] Verify the exact project/repository, retain the before-state and disconnect
  only that Git connection. Provider reload confirmed removal on 2026-10-20;
  an independent 2026-10-25 read of the exact project Git settings still shows
  no connected Git repository. Project/deployments and the account App remain.
  Netlify, domains/secrets and other repositories were not changed. Protected
  `workflow-improvement-research/vercel-retirement/result.json` records retirement;
  `.local/africmade-firebase-s180/play-listing-prep/vercel-git-disconnection-readback.json`
  records the latest read-only verification.
- [x] After that normal push, GitHub reads at 2026-10-20 23:34:18 UTC observe
  zero status contexts, check runs or deployments for `3c1b539`. Protected
  `vercel-retirement/post-push-observation.json` records this point-in-time
  no-trigger observation, not a permanent guarantee. No required CI jobs were
  triggered by this non-main/no-PR push; the empty aggregate’s `pending` label
  is neither queued CI nor green checks.

### R01 — Finish B09 source and CI qualification

[DEP-049](../specs/deployment/DEP-049-africmade-domain-and-app-cutover.md),
FE-021, FE-053, FE-074; depends on the frozen source above.

- [x] Implement the bounded routing fix: remove only the manual physical image
  rule, preserve all seventeen aliases, official url/w/q captures, IPX
  compatibility, fallback order and the exact function image exclusion.
- [x] Focused routing/private-media regressions pass; this correction changes no
  UI geometry or native/runtime-function source. Preserve original failed proof.
- [x] Admit terminal composite check (all 77 commands), clean web release and
  20/20 full acceptance on c6dd. Preserve the failed full check and isolated S140
  pass; no skipped commands, increased timeout or fabricated raw exit-zero claim.
- [x] Review/stage exact task files and push `a153547` and `7e24014`. Preserve
  unrelated `deno.lock`; no history rewrite or force push is implied.
- [x] Verify all five remote jobs green on `7e24014` in run `39509285979`
  attempt 2. Preserve the original core fixture failure and its unchanged retry.

### R02 — Published B09 recovery; classify browser cancellations (CURRENT)

Depends on **R01** and the consumed exact DEP-049 recovery approval. Published
`6ad7f59795812d9f56be42a2` is independently verified ready; the original operator
stop remains a stop, not a fabricated successful apply result.

- [x] Assemble the complete deployment with only the corrected physical
  `_redirects` bytes changed. Retain byte-identical virtual config, both Linux
  function ZIPs, worker schedule, completed edge artifacts and all three deploy
  blobs. Local manifest/lineage, 114/114 focused tests and actual `--check-local`
  admission pass; successful final CI is bound (traceability E5).
- [x] Prepare/read back the exact site/account/domain/deploy plan and obtain the
  owner’s exact recovery approval. Source is `7e24014`/c6dd; compiled runtime
  remains `d78dcf5`. Consumed authority does not approve another operation.
- [x] Run the single approved operation. It stopped at
  `same_deploy_manifest_update`; preserve that receipt and its unproven cause.
  Subsequent read-only qualification independently finds this deployment ready
  and published, with 786/786 content hashes/sizes, no missing files, both exact
  function hashes and all 41 environment fingerprints unchanged. Five metadata
  paths require unique ASCII-case mapping; exact path bytes are not proven.
- [x] GET monitor records 26 checks, zero failed checks, decodable original and
  384/640/3840 optimized images, public API/private nonexistent-fixture checks and
  the automatic scheduled worker passing. `/.env` remains generic public HTML
  with HTTP200: a known limit, not a 4xx privacy pass or universal secret proof.
- [x] Actual Chrome records nine widths with no overlap/overflow and decoded
  images; 1024/390 card → preview → showroom → Back journeys complete with zero
  page errors/blocked writes. Its overall `passed: false` is preserved for eight
  unclassified aborted fetches; task success does not erase network evidence.
- [ ] Classify the retained request cancellations. A separate instrumented journey
  completes without page/HTTP failures but retains six HTTP200 RSC cancellations;
  only one analytics abort is proven to be the local test harness. It cannot
  retroactively classify the original eight. Do not claim an all-green browser
  result or complete web qualification from the successful visible journeys.
- [x] Record exact source/deploy/CI/receipt identities and limits in traceability
  E5/DEP-049. Database, Auth, DNS, email and signing were outside this deployment;
  no automatic retry/restore or new production operation follows these receipts.

### R03 — Reconcile public and management workflows

#### S198 — retained private starter wording and publication guard (CURRENT)

FE-052 owns the exact three-draft correction. The prior protected 48-field diff
is a proposal, not an admitted hosted write; its owner-edited About and products
would lose their current publication guard if the old prefixes were stripped
alone.

1. [x] Inspect the protected before/after plan and current first-publication
   paths without a hosted query or mutation.
2. [x] Prepare a tenant-scoped, field-hash audit receipt and server/client
   readiness guard in isolated source; test unchanged, edited, hidden, relisted,
   malformed and other-tenant cases. No customer text or IDs belong in source.
3. [x] Focused PostgreSQL first-publication/tenant tests and typecheck pass.
   Local Google Chrome at 1440/390 and Expo web preview at 390 show the
   receipt holding About/products until owner edits them, with Publish disabled
   and zero publications after Save/reload. No new public label appears.
   Protected source-bound receipts and captures stay local; installed Android
   is outside this source review.
4. [ ] After source qualification, rebuild the protected exact correction against
   current production versions and owners. Test its compare-and-swap and inverse
   rollback on disposable PostgreSQL; only then consider a separately admitted
   hosted correction. Do not publish protected QA artifacts.

#### S168 — timely staff reply must keep Transport live (release-blocking defect)

The full support gate found that a later staff reply replaced the earlier
timely one in the deadline query, making a valid live case look overdue.
BE-018 and FE-019 own this correction.

1. [x] Record the first-public-reply rule in BE-018 and FE-019 before code.
2. [x] Use that same server-authoritative timestamp in guest and owner receipts,
   deadline enforcement, web and Expo. Preserve a late-first-reply handoff.
3. [x] Prove timely-then-late reply and reassignment with focused PostgreSQL/model
   tests, web/Expo Chrome and 38 affected UI cases; the first timestamp is queried
   outside the bounded transcript. All 20 remaining check stages pass. Protected
   evidence: `.local/s168-support-response.log`, `.local/s168-focused-ui.log`,
   `.local/s168-check-tail.log`, `.local/s168-browser-review/receipt.json`.
   Raw web GET abort provenance stays open; installed Android is separate.
4. [x] Carry the passing correction into the S162 GitHub, web and Android gates
   (traceability E9). Installed-device qualification remains separate.

#### S162 — professional SharedTrucks live wait and callback handoff (CURRENT)

Owner direction: state plainly that a live agent from the selected logistics
service provider will join to arrange the shipment. Do not use “coordinator.”
Until provider-owned staff accounts are implemented, MirtPage support staff
operate the internal queue on the provider's behalf; provider-owned routing is
still future work. The assigned staff response cycle becomes overdue after two
minutes; retain the bounded staff alert/admin email path and privacy rules. At
2:00 show that the provider's team is busy and an elapsed wait counter. At 3:30,
without Join/reply, stop the live chat and replace it with a callback form.
Prefill the already captured phone, allow correction and optional email, require
at least one valid contact, then submit one follow-up into the existing staff
case. After success show a static receipt only. Stop both conversation and
unread-alert polling at timeout; do not keep a public message portal open. The
internal case stays available for staff to call/email and is not resolved or
reclassified as a new shipment. No draft is auto-sent. Unassigned work keeps its
separate ten-minute manager alert and is never blamed on an absent agent.
Existing visitor/owner idle clocks remain unchanged outside this no-agent handoff.

1. [x] Record the corrected 2:00 staff-overdue and 3:30 callback limits in this
   checklist and FE/BE/notification specs before changing production code.
2. [x] Change assigned response projection, queue filtering, bounded escalation
   sweep and precise tests to 2:00; retain ten-minute unassigned escalation,
   assignment epochs, deduplication, privacy, no-catch-up handling and worker
   bounds. No schema change is expected. Pure assigned/unassigned boundary
   checks and local API/PostgreSQL workflow readback pass.
3. [x] Keep server-created wait timestamps and server-clock samples authoritative.
   At 3:30 the active no-agent conversation must present the same deadline in
   web/Expo and enforce it on the server; stale DTOs, sleep, reconnect or late
   replies cannot reopen the live portal. The earlier same-thread composer test
   found a transient Expo clock race; retest monotonic phase changes against the
   callback form.
4. [x] Add an idempotent offline-follow-up action that saves corrected phone,
   optional validated email and the request to the existing staff case, without
   creating a new shipment or resolving/removing the case. Reject live public
   reply/read actions after the no-agent deadline. Use the existing bounded
   support queue and preserve rate limits, participant authorization and privacy.
5. [x] Replace the live UI at 3:30 with a concise callback form; prefill phone,
   offer optional email and require at least one valid channel. On success show a
   static receipt naming the contact channel(s). Stop transcript and unread-alert
   polling. Author English, Amharic and Afaan Oromo by meaning; test 320/390/
   desktop layouts and validation/error/retry states.
6. [x] Run focused wait-boundary, response-deadline, callback idempotency,
   privacy, localization and type checks. Actual Chrome starts a labelled journey
   in Expo 390, then completes callback flow on web 1440/390; local PostgreSQL
   confirms one same-case callback, contact values, staff visibility and no public
   reads/polls after timeout. Cover guest and owner scopes, lost-response retry,
   and staff phone/email follow-up. A fifth prior shared-preview start was rate-
   limited before chat creation; do not bypass it. The old shared journey proved
   only the superseded composer path; do not cite it as new-flow evidence. Raw web
   `GET /api/public-support` cancellations remain unclassified. The passing
   `.local/s162-transport-review/callback-journey-summary.json` records Expo,
   desktop/phone web, same-case database readback, zero settled polling, and
   Amharic/Afaan Oromo; focused callback/API tests and the complete local checks
   pass. Installed Android and hosted email delivery are separate.
7. [x] Verify owner transport, staff inbox/Join/reply/read, and assigned
   two-minute overdue/admin-email delivery against the local API/database.
   Unassigned ten-minute handling and existing alert privacy must remain intact.
   This is local adapter/sink evidence, not proof of hosted email delivery.
8. [x] Complete the remaining affected owner/staff journeys, then record a
   source-bound agent visual pass/fail decision under DEP-002 S165 before full
   `npm run check`, acceptance/release gates or remote CI. The owner and staff
   receipts and `.local/s166-agent-visual-review.json` record the passing local
   decision; installed Android remains a separate gate.
9. [x] After the passing agent review, qualify PR #37 and the merged main tree;
   publish the exact web artifact and compile one signed Android version 3 AAB
   with a derived APK. Traceability E9 separates CI, deploy and artifact proof
   from phone/Play qualification; protected receipts retain approvals and stops.

Future direction recorded, not in current scope: if staff call and invite the
visitor back to live chat, use a one-time case-bound code (expiring,
attempt-limited and single-use). Activate polling only after code redemption.
Do not implement this until a separate spec defines code delivery, verification
and session behavior.

#### S163 — end a timed-out request and start another (CURRENT defect)

The reported transport chat displayed End chat but the server refused it after
the 3:30 handoff; its submitted-callback receipt offered no new intake. BE-018
and FE-019 own the corrected authority and web/Expo behavior.

1. [x] Record timeout-close and callback-receipt contracts before code.
2. [x] Permit one authorized explicit close after handoff, with regression for
   the exact deadline, duplicate close, foreign token and no callback creation.
3. [x] Add Cancel request to the callback form and Send another request to its
   static receipt on web and Expo; verify old-case retention and fresh-intake
   identity without background polling.
4. [x] Run focused API/PostgreSQL and Chrome workflows, capture phone web/Expo
   screens and record a passing agent visual review for this scoped defect.
5. [x] Requalify revised source, GitHub PR/main, web deploy and one locally
   signed Android artifact under S162 and DEP-049 (traceability E9).

#### S164 — name businesses without exposing location-mode jargon (CURRENT defect)

The first S164 visual review was rejected: the internal **City only** label
appeared on visitor-facing web and Expo pins/previews. FE-021 now requires the
business name and actual city only, including accessible names and group cards.
Owner location choice uses plain action language. No coordinate or clustering
change is needed.

1. [x] Record the corrected web/Expo marker, preview and owner-choice wording in FE-021.
2. [x] Remove internal location-mode text from visitor UI on web and Expo;
   keep the business name, city and current touch/accessibility behavior.
3. [x] Add focused marker regressions and inspect actual Chrome desktop, phone
   web and Expo screens using synthetic tiles. Source-matched walkthrough:
   `.local/s164-marker-review/clean-public-copy/receipt.json`. The local
   web/Expo owner setup and saved-location journey also passed via
   `capture-signup-city.mjs` after the label change.
4. [x] Record a passing agent visual review of the source-matched pin,
   preview and owner-choice screens under DEP-002 S165. Include this fix in
   the pending GitHub/web/native delivery batch.

#### S166 — owner transport new-request route stays in sync (CURRENT defect)

The local owner walkthrough reproduced a route mismatch: after Start and End,
Send another request changed the URL to `?new=1` while the ended chat stayed
mounted. FE-019 S162 owns this same-account new-request contract.

1. [x] Record Start → End → Send another request, case retention and router/URL
   consistency in FE-019 before production code.
2. [x] Replace the address-bar-only case selection with a Next router transition;
   keep the validated case ID and owner draft behavior. Focused React owner
   workspace tests pass; real Chrome reached the fresh web intake.
3. [x] Prove the transition in focused React and actual Chrome owner web/Expo
   journeys. Confirm the ended database case remains, the fresh intake appears,
   and Chat history still reaches the original reference. Compact the Expo owner
   intake utilities and keep the shared Afaan Oromo language control within
   320px; inspect 320/390 in English, Amharic and Afaan Oromo under FE-053.
   Record an agent visual decision under DEP-002 S165. Local Chrome web/Expo
   owner cases, database readback and English/Amharic/Afaan Oromo 320/390 captures
   pass; `.local/s165-owner-transport-browser/receipt.json` and
   `.local/s166-agent-visual-review.json` record the evidence and limits.
4. [x] Include the fix in the S162 full gates, GitHub integration, web rollout
   and locally signed Android artifact (traceability E9).

#### S167 — align unpublished Android listing and campaign draft (CURRENT)

1. [x] Record current Inbox, selected logistics provider and Shipment records
   claims in FE-070 before changing launch drafts. Keep live movement and
   provider-owned tenant accounts out of current claims.
2. [x] Update English, Amharic and Afaan Oromo Play/campaign drafts using active
   interface terminology; preserve draft and native-speaker-review status.
3. [ ] Run the focused draft/copy assertions and include this source in the
   release gates. Do not describe draft copy as published Play content.

### S153 N16 — localized login showroom headline

S154 superseded this wording with account sign-in copy. The live AfricMade
login page follows the newer FE-049 contract. The older strings remain in the
catalog for compatibility.

### S153 N15 — restore foreground transport polling after Send

- [x] Retain the actual foreground stale UI/backend difference and normal
  Back→dock same-case recovery; pause the lower-priority N12 compact layout work.
- [x] Record FE-053 cancellation/renewal/focus/closed acceptance before code.
- [x] Reproduce with actual Buying React source, signal-aware settling/held
  cancelled reads and paused virtual time. Normally rejecting aborts pass; a held
  cancelled read starves the old loop. Preserve the initial clock-fixture failure.
- [x] Root authorized generation-owned read leases, current-only rescheduling and
  existing-cadence mutation wake. All26 race/idle/owner/storage tests, mobile/test
  types and219 specs pass; no layout, API or credential behavior changed.
- [ ] Current physical step: verify the same case updates messages/read state
  after Send without leaving. Native abort settlement, DEV Fast Refresh effects
  and release-build reproduction remain unproven; combine the verified fix with
  existing visual/full/release qualification.

### S153 N14 — linked staff assignment eligibility

- [ ] Define BE-018 Supabase-mode assignment eligibility using the existing
  immutable Auth link, while retaining the established legacy-runtime behavior.
- [ ] Reproduce legacy/unlinked immediate selection and worker/recovery cases
  with isolated managed-mode fixtures; preserve workload fairness beyond100,
  explicit new assignment, and no identity creation as regression invariants.
- [ ] Dependency: finish source-pinned paired case70 and obtain root GO before
  touching the combined production support adapter; do not reshuffle old cases.
- [ ] Apply only the reviewed eligibility correction and pass the focused RED/
  GREEN and existing queue/security tests.
- [ ] Separately verify actual local autoassignment to a usable staff identity;
  retain ordinary login and Join/reply evidence. No provider/link/role mutation.

### S153 — native conversation density and inactive-pane accessibility

- [x] Retain physical waiting-chat geometry as N12 and the installed RNWeb
  inactive-pane gap as N13 in the existing S153 issue inventory. Modal screenshot/
  XML timing and verbose Android hierarchy limits remain classified separately.
- [x] Record FE-019/FE-053 acceptance before production edits; master §§13/19
  already govern task-first chat and inert hidden controls.
- [x] Preserve native flags and add only explicit browser hidden/inert state to
  the existing Market panes. Old source fails the new regression;23 focused
  actual-source/installed-web cases, mobile/test types and219 spec links pass.
- [x] Actual Expo Chrome390/1440 passes272 Tab/Shift+Tab steps, real accessibility
  exclusion, mode/handle switches and About→Market return with Products/camera/
  zoom restored. The corrected map-remount harness assumptions and prior stops
  remain retained; no page errors, failed requests, writes or public tiles.
- [ ] Include N13 states in the existing batch visual review before full gates.
- [x] N12 dependency: paired audit and N15 diagnosis are complete; root authorized
  the layout-only correction after its26 focused polling/state tests passed.
- [x] Compact active utilities/status and place the single End action near the
  status. Intake and N15 polling bytes are unchanged. Installed RNWeb passes18
  locale/role/viewport states plus enlarged-text stress;38 state/race/idle/owner/
  storage tests qualify in composite after the retained raw-div style-port failure
  is corrected. Mobile/test types and219 specs pass; no shared copy changed.
- [ ] Current N12 step: review actual Expo and physical Fast Refresh on phone/
  landscape/keyboard; include affected states in the existing combined review.

### S153 — main navigation selected state

- [x] Preserve the ordinary local-code owner Account success and classify its
  missing DOM selected state as the installed React Native Web mapping gap.
- [x] Apply FE-053's explicit tab-selected attribute while preserving native state
  and route behavior. Prove old-source RED and focused native/installed-web checks,
  then freeze: nine tests and mobile/scoped types pass; actual extra owner task,
  Support and sign-out review remains coordinated separately.

### S153 N07 — owner history empty-state correction

- [x] Classify existing phone XML: both empty Support pager buttons are disabled;
  the defect is missing empty guidance and unnecessary controls, not paging access.
- [x] Apply FE-019's ready empty/single/multiple-page presentation contract to
  native Support and Transport history, preserving composer and retained state.
  Existing actual-source/React regressions pass 24 tests; mobile/scoped types and
  219-spec validation pass. Source is frozen; these are controlled component tests.
- [ ] At the coordinated local readiness checkpoint, review actual Expo and the
  admitted development client; include N07 in the existing combined visual review.
  No backend, email, navigation redesign or additional full gate is implied.

### S153 — PostgreSQL idle-disconnect containment

- [x] Inspect the actual pool factory and installed driver, then retain a
  controlled old-source RED: idle disconnect escapes without a pool listener.
  The lost local web/worker process cause remains unproven; no database was used.
- [x] Implement BE-027's factory-only sanitized handler and prove idle eviction,
  fresh-client recovery and unchanged query/transaction rejection with the actual
  installed driver and non-network Client port. Three focused cases pass; the old
  adapter fails the real idle-event case. Existing gate registration, scoped types,
  static script and 219-spec checks pass; no supervisor or running-stack changes.
- [ ] Include the reviewed backend patch in the existing combined qualification;
  preserve full-gate and runtime monitoring limits rather than claiming an outage
  rehearsal or a proven explanation of the previous server exit.

### R04 — Finish email and owner-security release boundaries

FE-070/073, BE-059/061, DEP-029/043/048/050. Depends on served assets and explicit
hosted configuration review; this is separate from the B09 deployment approval.

- [x] Existing MirtPage domain/Auth origin/callbacks and schema 77 are applied and
  independently read back; Google login remains disabled. Preserve stable keys,
  identities and existing aliases rather than recreating managed projects.
- [x] Opaque-white logo source, light/dark review and its local release checks
  pass; the new PNG is publicly served. Prior MirtPage sender/subject changes
  and an actual owner email are separate verified evidence.
- [x] With asset readback and exact DEP-029 owner approval, apply/read back only
  the thirteen Auth HTML fields. Sender/subjects/settings stay unchanged; this
  operation sends no email. Actual inbox/dark-mode rendering remains separate.
- [ ] Verify separately authorized labelled tracking-code, shipment-detail and
  overdue-staff emails reach the intended inbox; provider acceptance/worker logs
  alone are not delivery proof. Keep server-only Gmail credentials private.
- [ ] Keep owner email-change initiation disabled until the exact secure Auth
  settings/templates/notices, both mailbox proofs, UUID reconciliation/session
  fence and monitored owner workflow pass. Local Mailpit tests do not activate it.
- [ ] Any request to restore Google sign-in requires renewed scope, recoverable
  credential authority and actual login proof; do not silently reenable it to
  close a historical launch checkbox.

### S153 parallel web preview-context correction — FE-065

- [x] Record the live desktop/phone finding and ready contract before production
  code: discovery cards must visibly expose available business city and optional
  merchant grouping; repeated case-equivalent location parts display once.
- [ ] In the separate FE-065 worktree, reuse the existing discovery contract and
  three web consumers; preserve native, API, canonical product actions and tenant
  boundaries. Run focused regressions and actual desktop/phone Chrome tasks.
- [ ] Combine the reviewed native and web fixes on clean frozen source, record
  a source-bound agent visual pass, then qualify applicable gates and artifact/build
  admission. Do not treat separate worktree proofs as combined release evidence.

### R05 — Qualify the current Android version 3 candidate

DEP-042/043/044/049. Hosted device workflows use stable compatible APIs and the
owner's actual phone availability. Version 2 development-client evidence below
is retained; it does not qualify the newly built version 3 release candidate.

- [ ] Owner-requested physical development loop (current): prepare one local
  arm64 MirtPage development client using the existing package and signer, with
  no data reset or Play upload. Verify exact build-tool admission and local
  API/Auth/Metro identity before building/installing; use Fast Refresh for later
  JavaScript fixes rather than repeating release builds. Keep final standalone
  release and push/App Links evidence separate from development-client results.
  Exercise actual touches and visuals across discovery/map/filter/Back,
  showroom/media/collections, product/options/inquiry/contact, visitor and owner
  transport/tracking, Account/setup/edit/save/cancel, locales/keyboard/safe areas
  and permission/background/error paths. Use controlled local fixtures for writes,
  keep one issue list, and verify fixes on the phone before closing their IDs.
  - [x] Owner approved the exact one-development-APK tooling exception
    `668d3dca…0651`. Native source/lock/package/signer are bound independently of
    evolving Metro JavaScript; no Play upload or paid build is included.
  - [x] Root reviewed development credential isolation: 16 security and 41
    affected tests pass, with unchanged production keys and no legacy fallback.
    Floating-action scroll clearance passes focused tests and 13 actual Expo
    states; neither result is physical Android proof.
  - [x] Preserve both failed attempts and qualify the same-source installed-JDK17
    correction. Final development APK `0d579aed…ab47d8` independently verifies
    MirtPage/com.mirtpage.app/version2, registered signer, arm64, debug launcher
    and 16KiB ZIP alignment. No app JavaScript is embedded; this consumes only
    the approved development-client exception, not a Play/release admission.
  - [x] Actual Android Metro compilation verifies development mode, local API/
    Auth, scoped credentials and the synthetic native map binding. Expo57 uses
    generated environment bindings rather than the verifier's old literal-inline
    assumption; the classified verifier correction preserves the same invariant.
  - [x] Data-preserving installation verifies exact development APK
    `0d579aed…ab47d8`. Real Fast Refresh visual probe and restoration retain the
    same Tracking state (`physical-development/fast-refresh-receipt.json`).
  - [x] Actual native map31→22/9→terminal3 preview→Afia detail→Explore showroom
    passes. Product Add/inquiry count1 and all3 enabled contact options expose
    the complete message above the floating dock. Empty Tracking email entry
    opens; verified-session restoration is not yet tested.
  - [ ] Current physical step: continue the broader role, keyboard, lifecycle,
    conversation and accessibility audit, retaining one issue list. These DEV
    results do not qualify standalone release, push/App Links or Play delivery.
- [x] One authorized compilation produced version 2 AAB and derived APK; independent
  static inspection verifies package/signing/config/resources/App Links/Hermes,
  native library equality, ELF alignment and zipalign. Exact hashes: traceability E3.
- [ ] FE-069/BE-058 Android tracking storage correction; device proof remains:
  1. [x] Verify version 2 installed APK identity and retain bounded public-flow
     captures plus the failed tracking entry/retry. No chat or email was sent.
  2. [x] Define a collision-free full-origin hex key accepted by installed
     SecureStore; strengthen storage/component fixtures and retain old-source
     red proof before the minimal production fix.
  3. [x] Pass focused storage (9), controlled Tracking component (6), mobile and
     strict test typechecks, and spec validation. Preserve the sandbox launch
     stop separately from actual red/green component results; device is unproven.
  4. [x] Integrate the selected audit-fix batch and pass the applicable full
     gates on the frozen source (traceability E9).
  5. [ ] The separate DEP-044 one-build admission produced signed version 3
     artifacts (traceability E9). Physically confirm email entry, secure
     save/restore/logout and final screenshots on that binary.
- [ ] Confirmed native owner UX batch — FE-053/FE-056/FE-064:
  1. [x] Record the three physical/source findings and acceptance before code;
     preserve the independently focused tracking storage correction.
  2. [x] Retain interactive Account entry across the actor-keyed navigation reset;
     keep cold restoration, refresh, denial and logout isolation unchanged.
     Intent is transient and bound to the validated actor.
  3. [x] Use compact private product rows and one persistent product Save/Cancel
     bar with a single scrolling form; retain exact commands and dirty/busy guards.
  4. [x] Focused tests pass: root/resource 8, Account hub 8, editor/removal 15 and
     logout/SDK 5; native and scoped types and validation of all 219 specs pass. Real
     en/am/om labels fit controlled phone/landscape geometry. The old root-layout
     control fails both interactive login cases; no actual Expo/device pass is inferred.
  5. [x] Review actual source-bound Chrome/Expo tasks: visitor Tracking email
     entry; local SDK fixture owner Account, compact Products/Edit, dirty
     Keep/Discard, en/am/om at 390/844 landscape actions, blocked Save→retry→exact UI
     restore. API readback confirms outcomes; ordinary email-code entry remains
     Auth 429 and corrected physical Android is unverified. Protected receipt:
     `tracking-storage-fix/expo-owner-actual-review-result.json` in the S153 audit.
  6. [ ] The combined agent visual pass, full gates and exact local version 3
     artifact are recorded in E9. Physically retest the corrected binary.
- [ ] With the owner's phone available, verify installed artifact identity
  and actual visitor/owner/chat/tracking/signup/save/cancel flows, gestures,
  foreground/background/resume, playback, clipboard/social OS handoffs and cold/
  warm App Links. Expo localhost:8082 is separate evidence; do not use an emulator
  contrary to the owner's instruction.
- [ ] Verify permission denial, notifications/background/tap/mute/logout/expiry,
  truthful reads and device runtime. Manifest declaration is not an overlay grant.
  Retain Expo Doctor 19/21 and inherited permission/tooling limitations explicitly.
- [ ] Capture genuine current Android phone screenshots for the new listing.
  Authorize another build separately only if artifact/source changes require it.

### R06 — Start the new MirtPage closed test

DEP-044/049. Console/listing/credential and draft preparation can proceed while
R02/R05 are unfinished. Upload and track activation require the exact admitted
artifact, compatible live API, required setup and normal scoped approval.
Physical-phone/OS evidence may be completed within closed testing and is required
before production readiness; it is not an invented prerequisite to every Play
preparation step. A first upload may use normal Console controls or a separately
authorized app-scoped submission credential; neither method starts the test clock.

- [x] Separate MirtPage app `4975632567188114692`, package `com.mirtpage.app`,
  existing signer, new Firebase client, icon and charcoal listing graphics are
  provisioned. Twelve owner-confirmed addresses are selected privately for Alpha;
  listing/policy/reviewer saves are recorded, not represented as final approval.
- [ ] Freshly inspect the correct app, all listing/localization/assets/screenshots,
  policy/Data safety/privacy/deletion/reviewer/target-audience/content-rating
  states and app-scoped submission authority. Resolve incomplete IARC/Play steps
  through permitted owner/provider controls; never invent questionnaire answers.
- [ ] Obtain exact upload/release approval for the inspected artifact, upload to
  the verified new app and publish the closed track; confirm actual availability
  and the correct opt-in link. Do not modify another app or send invitations
  without the existing explicit messaging authority.
- [ ] Confirm at least **12 genuine testers actually opt in continuously for at
  least 14 days**, use the app and provide feedback. Addresses, internal testing,
  an APK download, old Suqpage enrollment or an inactive track do not start this clock.
- [ ] Apply for production access with truthful test results, then obtain the
  separately required approval for public rollout and monitor it.

### R07 — Public discovery, marketing and test-account handoff

FE-049/052/055/063/064/070/071; DEP-041/044/049.

- [x] Verify canonical/sitemap/robots/structured/public product HTML and that private,
  draft and demo records have the intended indexing exclusions. Search Console
  submission and actual indexing require separate provider evidence.
  The 2026-11-14 live R07 review on published main `0aa9ede` passed canonical
  Market/About/Featured/directory/legal pages, robots and tracking exclusions,
  server-visible product links/text, bounded sitemap shape, flagged-demo and
  invalid-product `noindex`, and missing-showroom HTTP 404. It found two
  fictional portfolio examples mistakenly recorded with `is_demo=0`: Dara Clay
  Works (business 50) and Wabi Bottled Water (business 62), which put two
  showroom and eight product URLs in the sitemap with `index, follow` and
  JSON-LD. Their briefs establish fictional identity; neither belongs to the
  S196 64/256 simulator cohort. After an exact protected before-image and owner
  approval, the only hosted change set those two `is_demo` values to 1 in the
  independently verified `africmade` Supabase project. Exact readback found all
  other selected identity/discovery/product/enrollment fields unchanged, the
  64/256 cohort intact, direct pages `noindex, follow` without JSON-LD, and
  both example product listings still discoverable in Market search. At
  22:16:02 UTC, after the sitemap's 300-second cache window, an ordinary GET of
  `/sitemaps/0` returned six static URLs and no Dara/Wabi entries, down from
  16 URLs before correction; robots still points to the canonical sitemap and
  published health reports source `0aa9ede`. Live draft/suspended and >10k
  paging were not exercised; local FE-071 tests cover those paths. Search Console
  submission and actual indexing remain separate provider evidence.
- [ ] Reconcile professional current-brand Play and coming-soon media/copy in
  en/am/om with actual UI; retain the approved charcoal layout and single logo
  palette. Business narrative covers what businesses sell, make or grow without
  social-post clutter; no services marketplace or checkout claim returns.
- [ ] Obtain official TikTok/Instagram handles, prepare the campaign schedule and
  remaining exports, then use separate authorization for actual posts/messages.
  No official handles or campaign publication is assumed.
- [ ] Deliver a private up-to-date role/account and screen-by-screen testing guide
  for visitors, owners, granted/revoked staff, admin and reviewer workflows.
  Preserve private login aliases; never commit passwords or expose them publicly.
- [ ] Keep real merchant identity/media truthful, public demo contacts intentional
  and alcohol/tobacco prohibited with removal/moderation when found. Do not alter
  real accounts or recreate old demo operations to satisfy stale checklist prose.

### R08 — Finish documentation and workflow housekeeping

GitHub workflow follow-up (DEP-002, L0):

- [x] Inspect actual default branch/divergence, PRs, protection and reported
  deployment wiring, retaining uninspected-hook limitations.
- [x] Add one focused GitHub skill and concise branch/commit/PR/merge guidance;
  retain the existing PR template with change-level-appropriate evidence.
- [x] Review selected upstream skill candidates and installation/provenance rules;
  validate the documentation/skill and representative workflow cases.
- [ ] Integrate the reviewed task after its parent documentation/release dependencies;
  verify current-head checks and delivery wiring. No remote merge, settings
  change or deployment is implied by the instruction-only skill.

DEP-002; additive to shipping. Work only in the isolated documentation worktree
from `7e24014`; keep the exact release checkout unchanged.

Ordered L0 plan, recorded before replacing documents:

- [x] Three focused project skills and thin routing, updated setup/readiness docs,
  and recurring static workflow checks are implemented and focused-tested.
- [x] Inspect governing instructions and the clean base; apply the reviewed
  compact master/checklist/traceability candidates and reconcile actual outcomes.
  Preserve all numbered master anchors, immutable spec/ADR links and unfinished
  requests. Keep history in Git/existing records; create no new archive.
- [x] Validate structures, specifications, identity/narrative and local references;
  inspect the docs-only diff. No application rebuild, full gate, provider write or
  additional approval requirement belongs to this L0 maintenance task.
- [x] Obtain root review and commit/push the six documentation paths on the
  isolated docs branch. Preserve failed receipts and the composite/raw-exit distinction.
- [ ] Integrate that docs branch and verify applicable checks on the resulting
  head; its isolated publication does not change the exact release checkout.
- [x] Verify the three original project skills appear in the current host catalog.
- [ ] Verify new GitHub-skill discovery and actual selection/routing; reviewed
  cases and Node YAML checks alone do not prove selection. Missing PyYAML is a
  recorded optional-validator limitation, not permission to install globally.
- [ ] Prioritize demonstrated engineering follow-ups from
  [engineering readiness](operations/ENGINEERING-READINESS.md), measure observed
  reliability/time/cost, and keep nonblockers separate. No broad architecture
  rewrite, paid provider, global setup or unattended schedule is implied.

### R09 — Retained nonblocking decisions

- [ ] Keep iOS identity/device/release setup deferred until its Apple team and
  actual delivery scope are available; an Android artifact does not establish iOS.
- [ ] Preserve inactive historical Google-login, old-app/API retirement and tooling/
  least-permission cleanup requests as explicit follow-ups. Do not rotate stable
  keys, delete old resources or remove compatibility without a scoped decision.
- [ ] Reconcile any inherited checkbox whose feature-specific acceptance is not
  proven by current evidence before closing it. Unknowns remain open under the
  relevant R01–R09 task; no age-based automatic completion is allowed.

## Evidence and retention

[Traceability](../specs/TRACEABILITY.md#current-release-evidence) owns the compact
source/artifact/approval evidence registry and cross-layer matrix. Existing
release records hold detailed historical results; do not duplicate their logs.
The protected consolidation coverage map accounts for all **273** formerly open
checkboxes with original line/section/content hashes and a current task. It does
not mark unknown items complete. Historical S-section identifiers remain usable
through Git at `d78dcf5` plus the c6dd source checkpoint; they are not current
instructions to restore superseded product behavior.

Before implementation: add a short ordered task and link its controlling spec;
identify dependencies, focused evidence, visual gate and rollout boundary. Update
only changed current state and evidence pointers. Security, tenant isolation,
privacy and data integrity remain mandatory; a digest is not hosted approval.

## Multi-business inquiry list and contextual discovery filters

- [x] Define visitor grouping, private per-business delivery and filtered choices under FE-075, BE-062 and BE-054. Master brief sections 4, 8, 9, 10 and 19 are affected.
- [x] Connect saved product selections, per-shop social handoffs and retryable inbox delivery.
- [x] Compute available choices from eligible businesses/products and retain selected filters.
- [x] Verify local desktop, phone and Expo journeys, separate seller receipts, response loss and carried-over saved items.
- [x] Merge PR #130, pass all five protected checks and the Android inquiry smoke,
  and verify both live widths on Netlify deploy `6b0afd6ce215cdcfafdc049b`. The
  [release receipt](https://github.com/falmata-tech/suqpage-saas/pull/130) includes
  the full CI pass and the local fixture timeout.

- [x] Reconcile the saved-inquiry driver and related entry points. The local pre-push check exercises the current screen and rejects the retired Android control. A temporary local Git remote verified failed, successful and docs-only pushes. See [DEP-053](../specs/deployment/DEP-053-native-android-qa.md).

## Platform operations and buyer follow-through

- [x] Define the audit follow-ups in FE-019, FE-026, FE-063, FE-072, FE-075, BE-051, BE-060, and BE-062. Master brief §§8, 13 and 19 are affected. Staff/admin use responsive web, visitors and owners use web and the app.
- [x] Implement and test safe staff grant defaults, missing-record recovery, role/status filters and atomic offboarding. Preserve existing grants and case history.
- [x] Wire staff claim, moderation escalation, report search and receipts, and the administrator attention view. Use additive private schema changes.
- [x] Wire confirmation and owner follow-up on web and Expo. Verify authoritative local readback in all affected roles.
- [x] Verify the notification permission prompt in Chrome, register a browser device, and confirm a real moderation push renders in Chrome. A new browser profile remains off until its own opt-in. Android QA showed and granted its system permission using the actual app bundle. Local sign-in mail reached the fixture inbox, and the assigned overdue email integration suite passed against a controlled transport.
- [x] Pass the source, browser acceptance and seven exact-head CI checks for [PR #138](https://github.com/falmata-tech/suqpage-saas/pull/138).
- [x] Apply migrations 84 and 85 in the guarded hosted transaction after exercising the backup. Verify the ledger, staff grants, public Market and unauthenticated private-route denial on [Netlify deploy `6b104cd46b307b2b39153796`](https://app.netlify.com/projects/africmade/deploys/6b104cd46b307b2b39153796).
- [x] Bind the send-only FCM credential to the production Expo project. An Android development build with the matching Firebase client received a normal fixture inquiry alert and opened that exact inbox item. The test device was revoked and the emulator closed.

## Producer verification

- [x] Define separate producer submission, review, decision, and public map outcomes in [FE-080](../specs/frontend/FE-080-producer-verification.md) and [BE-068](../specs/backend/BE-068-producer-verification.md).
- [x] Implement the guarded verification ledger, current eligibility, staff queue, owner tasks, and public map status for web and mobile. Verify tenant, role and concurrent-review boundaries.
- [x] Pass the desktop and phone Chrome and Expo submission, correction, approval and map journeys. Confirm both map labels, an Android pin and the first-viewport preview. The isolated test reviewer and case were removed, and the temporary emulator was closed.
- [ ] Run full local and remote gates. Apply the reviewed additive migration before Netlify publishes the matching source. Record web and native distribution evidence.

## Showroom-first discovery and producer facts

- [x] Confirm the live verification behavior and define the showroom-first work in [FE-081](../specs/frontend/FE-081-showroom-first-discovery.md) and [BE-069](../specs/backend/BE-069-published-producer-facts-and-visit-estimates.md). Master brief §§2, 5, 7, 10, 13 and 19 are affected.
- [x] Implement buyer-led homepage and SEO copy, a clear producer entry point, and dedicated About content for buyers and producers. The active locales and phone layouts passed focused checks.
- [x] Restructure the responsive web and native showroom. Chrome and Expo web passed story, cover player activation, explicit product details, inquiry selection and Back checks.
- [x] Wire optional producer and per-item data, including disclosed price and supply details. PostgreSQL and browser fixtures verify that explicit filters match only qualifying disclosures.
- [x] Implement labeled example badges, current real verification and public visit estimates. Isolated PostgreSQL verifies role scope, daily deduplication, retention and legacy-client safety.
- [x] Verify the integrated flow on Android. The review artifacts from the [exact-source Android QA run](https://github.com/falmata-tech/suqpage-saas/actions/runs/47012907633) cover catalog navigation, story, verification, product details, saved inquiry and Back.
- [x] Pass the seven checks on [PR #141](https://github.com/falmata-tech/suqpage-saas/pull/141), rehearse and read back migrations 87–89, and verify [Netlify deploy `6b10c9f9bb40307afd4f99d5`](https://app.netlify.com/projects/africmade/deploys/6b10c9f9bb40307afd4f99d5). A live Chrome visit increments the estimate once per network address and day. Google Play's signed submission for this release cycle is the earlier version 5.
- [x] Reseed and read back the 66 existing local example owners, their showrooms, and all 264 offerings. Verify that existing staff accounts remain available in the local fixture.
- [x] Refresh the 66 exact hosted example showrooms, 264 public offerings and the separately scoped Play review draft. Database readback confirmed the draft stayed private and the refresh generated zero visit records.
- [x] Verify that desktop keeps the catalog visible when switching producer information, that phone web and Android start on Products, and that product Back and quick inquiry work. Live Chrome checks covered both viewport sizes.
- [x] Verify location, business license and owner identity independently. The owner upload, assigned staff recommendation and administrator decision sequence passed in the provider-backed test. Live evidence requests require authentication and return private, no-store headers. The public API exposes only statuses.
- [x] Keep Market search and supply filters readable at intermediate widths. Real Chrome exercised the Filters menu, applied a supply criterion and restored focus at 790px, then verified direct controls at 1440px.

## Guest browsing and listing reports

- [x] Retire visitor blocking and move account-free reporting below the listing on web and in Android source. Chrome web and Expo verified footer placement and cancellation. Isolated PostgreSQL verified report validation, receipts and private staff access under FE-063 and BE-051.
- [x] Verify guest reporting, old preferences and the retired route. The [protected change](https://github.com/falmata-tech/suqpage-saas/pull/143) passed web and Android QA. Chrome verified the live report actions and cancellation on [the deployed web build](https://app.netlify.com/projects/africmade/deploys/6b1101effb07f444118611e5).
- [x] Lead the English AfricMade Play descriptions with account-free browsing. Play Console confirmed review of the two text changes.

### Web and Android release

- [x] Record the owner's standing release destination in AGENTS.md and DEP-044. Every Android version uses Closed testing – Alpha until an explicit request for public publication.
- [x] Verify the deployed web source and the MarketVision app. Play production access requires the existing closed testing program.
- [x] Verify FE-063's Android device block and unblock in the listing and About footers, including saved inquiry recovery. The exact-source native QA and post-merge run passed for [PR #145](https://github.com/falmata-tech/suqpage-saas/pull/145).
- [x] Pass browser and Android journeys, local checks with focused retries, protected gates, and live web readback. Qualify signed version 6. The signed APK installed and Android opened a verified live link. Local System UI interrupted later automation, and the full native workflow passed in CI.
- [x] Upload version 6 to the existing Alpha track and confirm Google review after automated checks.
- [x] Verify version 6 is Available to selected testers after Google completes review. The exact Alpha release detail page confirms 100% rollout across two selected countries.

## Example showroom colors

- [x] Audit the exact local and hosted example rosters under FE-054. Both have 66 chosen draft colors and 66 published colors. The hosted refresh added only the colors for Dara Clay Works and Wabi Bottled Water, using their existing logo and brief palettes.
- [x] Persist missing sample colors and seed future examples with their brand palette. Chrome verified the derived card border and View details colors on desktop, phone web and Expo.
- [x] Save a color from the owner Page color task on web and Expo. Both workflows reloaded the saved selection and updated the public API. The local test restored the example’s original color.
- [x] Verify the deployed accent presentation against four production example showrooms at desktop and phone widths on source `35f44b27`.

## Installation, header account and support email

- [x] Implement FE-034 and FE-013: equal desktop/Play controls, Showrooms navigation, and a literal account name or Login in the right header. Real Chrome passed visitor installation/close/focus and owner/staff/admin navigation on desktop and 320px phone web in all four offered languages. Source visual decision: pass, UI digest `fc81f100d755bf7b`. Native screen source is unchanged; no emulator session was needed.
- [x] Complete the support mailbox's owner verification, privately retain the replacement app password and verify Gmail SMTP authentication plus labeled self-addressed delivery in the correct support mailbox. A credential exposed by a diagnostic was revoked before replacement; the active replacement was kept out of output.
- [x] Owner explicitly approved replacing the masked old SMTP credentials without backing them up (2026-12-06). Protected before-settings and the tested new support credential remain available; reverting to the old mailbox requires a fresh app password. This admission applies only to the requested AfricMade SMTP replacement.
- [x] Switch Auth SMTP sender/user/password and the four existing production Netlify mail settings to the support mailbox. Full Auth readback changed only the three approved fields. Netlify readback preserved scopes, secret protection and empty nonproduction contexts; no higher-priority mail aliases exist.
- [x] Pass local release and four disposable-provider acceptance journeys. Execute every broad check stage; 490/491 workflow cases passed initially, and all three cases in the remaining test file passed after adding the new header to its existing isolated UI boundary. All later check stages passed separately. The initial infrastructure/harness failures remain recorded.
- [x] Integrate the navigation work through [PR #148](https://github.com/falmata-tech/suqpage-saas/pull/148). Main `26306629`, its post-merge quality/native checks, and [Netlify deployment 6b15093358e155dc1e850d03](https://app.netlify.com/projects/africmade/deploys/6b15093358e155dc1e850d03) passed live desktop/phone Chrome readback.

- [x] Reload production mail configuration through the existing Netlify pipeline on qualified main `26306629`: [deploy 6b156c78fdd3411589256552](https://app.netlify.com/projects/africmade/deploys/6b156c78fdd3411589256552) returned the expected source/site identity and healthy database readback. The owned Inbox received live Auth and labeled real application-SMTP-adapter messages from the support sender. Retired shipment routes remained HTTP 410; live staff-alert queue jobs were not used for testing. Branded email semantics and all five SMTP adapter failure/security tests passed.


## Owner entry and Android beta — local review batch

- [x] Focus web/native sign-in on producers and showroom owners, with clear account-free buyer browsing; preserve existing Auth and staff/admin authority (FE-038/FE-070).
- [x] Keep the normal Google Play control and route it to `/android`: goal 100 testers, a support-email invitation request, and the existing opt-in link for invited accounts (FE-034). No enrollment count or public rollout is implied.
- [x] Review actual Chrome at 1440px, 390px and 320px plus Expo Account at 390px across all offered locales. Buyer return, beta routing from the install dialog, invitation/opt-in destinations, reachable phone actions, unclipped Login and form entry passed. Agent visual decision: pass on UI digest `54aaca5c8b98f7b3`. Web/mobile type checks, 17 account/Auth cases, localization, narrative, PWA, composition, specs and workflow checks pass. No independent native-speaker review or Android emulator session was performed; no native interaction changed. Full release/remote gates wait for the admitted batch.
- [x] Apply the owner’s batching workflow immediately: finish means ready for local review; hold new remote builds, merges and deployments until an explicit batch-publication instruction. Existing main auto-delivery and all release gates stay intact (DEP-002/DEP-052).
- [x] Retain the batch on local branch `feat/fe-038-owner-entry-and-beta-invitation` for owner feedback. Web preview: `http://localhost:3145/login` and `/android`; Expo: `http://localhost:8083/account`. No new remote build or deployment is requested.


## Outcome-driven full platform audit — same unpublished batch

- [x] Read the referenced workflow and adapt its reproduce/sibling/readback/replay method to AfricMade (DEP-002). Keep routes and saved outcomes separate; no claim of independent human/agent review without evidence.
- [x] Inventory 68 web pages, 35 HTTP route templates and 15 Expo screen files; expand to 98 web role/query reads, 75 bounded HTTP checks and 40 Expo task variants. Role/retired expectations and fixture limits are in `docs/operations/WORKFLOW-AUDIT-ROUTES.md`.
- [x] Run actual desktop/phone role journeys and route sweeps with local Auth/PostgreSQL and synthetic tiles. Web acceptance: 30/31 initial plus the repaired owner job 1/1. Real Expo owner Save/reopen/Cancel/Discard/restore, database readback and invalid-link recovery passed; inspect settled screenshots rather than loading-only captures. Evidence/limits: `docs/operations/WORKFLOW-AUDIT.md`.
- [x] Reproduce and fix private Support download authorization after storage on web/mobile (BE-018), invalid native owner links (FE-053), the missing standalone mobile database fixture and save/screenshot harness assumptions. Controlled adapter/component checks pass 12/12; actual isolated PostgreSQL revocation passed. No production Auth/CORS relaxation.
- [x] Record short phone-web/Expo interaction videos on the owner's instruction. Review action timestamps and sampled frame sequences for panel/dialog/product-return/scroll behavior; keep recordings private/local and document their limits in the audit report.
- [x] Replay repaired jobs and finish the combined local gates: `npm run check` passed all 80 stages, including 493/493 shared UI cases without skips; 31 acceptance jobs have passing outcomes across 30/31 full + 1/1 focused replay, mobile contract/API and web/mobile types passed, and 242 specs/ADRs validated. Runtime/UI digest `965b0ccfb87ffb5260ca` unchanged after review. Native, external-provider and independent-review limits remain explicit in the report.
- [x] Save the scoped local audit commit and its findings/evidence report on the existing owner-entry review branch. Release remains held; no push, remote builds, deployment or Android publication. Web preview remains at localhost:3145; data-backed Expo preview uses localhost:8082.

## Exhaustive launch UI/workflow review — same local batch

- [x] Reconcile source routes and expand every owner/admin/staff task, modal and meaningful empty/populated/error state against current specs (DEP-002, FE_BASE, FE-013/019/026/053/056/074/075/080/081). Establish fresh role fixtures, action inventory and launch findings with severity/reproduction/readback.
- [x] Inspect actual Chrome desktop/390/320px and active locales across web and Expo, including full scroll depth, validation, focus, menus/dialogs and actual navigation. Record selected interactions; distinguish read-only route coverage from action/persistence coverage.
- [x] Fix reproduced launch-impacting defects across sibling surfaces using spec-first minimal changes. Use existing disposable/example data only, restore changed fixtures and confirm persisted outcomes, denials and safe return paths. Populate missing review states through bounded local fixtures.
- [x] Exercise relevant native Android interactions in one bounded emulator session when a source-qualified local development client is available; close only the emulator started by this task. Keep precise native/build/access limitations visible rather than claiming browser equivalence.
- [x] Freeze the reviewed fix batch, run appropriate focused checks then the complete applicable local gates, retain initial failures and final screenshots/video, and commit a prioritized launch-readiness report with the exact inspected coverage.

Final evidence: [launch review](operations/LAUNCH-READINESS-REVIEW.md), [fresh route ledger](operations/LAUNCH-REVIEW-ROUTES.md). Runtime/UI digest `098cfbfc9b02875bedb96`; all 80 quality stages, 499/499 shared UI cases, 31/31 full browser journeys, mobile contracts/API/rendering/types/build safety and Android export pass. Installed QA scenarios, independent-review limits, startup failures and scoped cleanup are recorded in the report. No publication is admitted.

Known intentional boundaries: retain the community map tile provider and current Gmail SMTP arrangement; no provider migration/configuration change. Respect the paused ongoing monitor, deferred physical-device/iOS work, closed-testing-only Play policy and reviewed-batch publication hold. These are not excuses to ignore an unrelated app defect. Other historical deferrals require evidence before they are classified as accepted.


## Clear sections and focused tasks — FE-082, same unpublished batch

- [x] Reproduce the hierarchy problem in actual producer/operator screens and record the new workspace → list → record → task contract before code. Master §§13/19 affected.
- [x] Implement grouped web/mobile owner navigation and focused product subviews with complete retained drafts, one Save/Cancel group and correct validation/Back.
- [x] Separate moderation queues from record operations and retain bounded return context, current role/tenant checks and saved outcomes; simplify administration hierarchy.
- [x] Inspect sibling public, verification, staff and account screens for the same structural problem; fix reproduced cases rather than indiscriminately add pages.
- [x] Exercise real Chrome/Expo desktop/phone/languages and the changed native Back/keyboard scenarios; inspect screenshots and verify authoritative Save/Cancel/moderation outcomes.
- [x] Final commit: frozen visual review, all 80 quality stages, 511 UI tests, 31 acceptance journeys, mobile gates and fixture cleanup passed; evidence/master/traceability updated in the [hierarchy review](operations/WORKSPACE-HIERARCHY-REVIEW.md). Scoped local commit saved and inspected with a clean tree and the staged-scope guard. Publication stays held.

## Final launch journey, hierarchy and capacity audit — same unpublished batch

- [x] Reconcile current web/mobile/API entries, user jobs and agreed deferrals against `d0307258`; inspect actual local/runtime/hosting boundaries and define measurable traffic targets before multiplying tests (DEP-002, workflow verification).
- [x] Review every active management section for scattered operations; exercise visitor search/filter/showroom/inquiry, producer signup and management, staff/admin cases, and return/recovery states in actual desktop/phone Chrome and Expo. Preserve first failures and distinguish route reads from completed jobs.
- [x] Probe real API/PostgreSQL search/filter correctness, query plans, bounded payloads/connections, concurrent signup/handle/idempotency races and mixed traffic on isolated local fixtures. Initial proposed target: 100 concurrent readers and 25 signup attempts; no higher owner estimate received. No load against hosted services, SMTP or public tiles.
- [x] Reproduce and batch launch-impacting repairs across sibling surfaces with controlling specs first; verify real saved/rejected outcomes, unchanged foreign records, errors/retry/cancel and readable task hierarchy. Keep agreed community tiles, Gmail SMTP, paused monitor, physical/iOS and publication deferrals separate.
- [x] Freeze after focused/visual review, complete all 82 quality stages, 512 UI tests, 31 production-build acceptance journeys and mobile gates; verify exact fixture cleanup and record measured capacity, limits and launch verdict in the [journey review](operations/LAUNCH-JOURNEY-AND-CAPACITY-REVIEW.md). Preserve failures and reuse only qualified unchanged inputs.
- [x] Save and inspect one scoped local commit with a clean task worktree and staged-scope guard. No push, remote build, deployment or Play upload without batch admission.

Frozen runtime/UI inputs: `5628087ed50fd4bbaee9` (699 files). Agent visual
checkpoint passes the reviewed Chrome/Expo states, translated setup/recovery and
settled logo geometry. Production build, all 31 acceptance journeys, mobile
qualification, all 82 quality stages and exact fixture cleanup passed. Scoped
local commit saved and inspected; final evidence is recorded and the task
worktree is clean. Publication remains held for the combined review batch.
Hosted visit cleanup continues using the older published code until this batch
is explicitly admitted and deployed.

## Challenge pass after launch qualification — FE-026 / BE-070 / DEP-002

- [x] Fresh reverse-order 78-state web sweep, 42 Expo states, 76 API boundaries, 48 cross-adapter search challenges and 258 role/link checks; preserve raw failures and distinguish page reads from completed jobs.
- [x] Reproduce the Account security overlap and sibling Page address link/heading overlap; update FE-026 before the action-group and shared-button repairs. Replay all 78 web states on the shared styles with zero styled-link/heading collisions, document overflow or main-content Axe violations; inspect repaired states and verify 80 role/language/size layouts, including actual 844×390 landscape.
- [x] Complete frozen final qualification: all 82 quality stages and 33 production-build acceptance journeys, including two real-route geometry/navigation regressions. Runtime/UI digest `5eb66eaabbcb206725ab`; test-input manifest retained privately. Timed search checks wait for acceptance/cleanup. Earlier 423b snapshot was rejected by the source guard after its 32 passing journeys when the shared repair superseded it.
- [x] Finish the [challenge report](operations/LAUNCH-CHALLENGE-REVIEW.md), FE-026 evidence and traceability; verify exact fixture cleanup, then save and inspect one scoped local commit with a clean task worktree. Publication remains held; no push, remote CI, deploy, EAS build or Play upload.

## Sponsor / Featured qualification and admitted release

Owner admission: review and repair sponsorship/Featured end to end, then publish
the combined branch to live web and Android internal plus Closed testing Alpha.
Use the same existing consented tester group on both tracks until the owner
provides a separate closed group. Public Android rollout stays unauthorized.

- [x] Trace current sponsor/schedule/admin/public/native contracts and remote/source state; define saved-outcome, privacy, cache, role and UI cases before changes.
- [x] Exercise actual admin create/edit/activate/order/pause and Featured Manual/Automatic save/reload/public readback; verify browser/Expo timing, future-day privacy, carousel controls and narrow/language layouts. Fix reproduced defects spec-first, restore exact owned local fixtures and reseed only when new data points require it.
- [x] Finish current-head native sponsor routing/Back, search, showroom, moderation and inquiry qualification. Final review-head and merged-main Android CI passed, including independent persisted inquiry readback and no fatal exception. Inspect representative screenshots; preserve both corrected harness failures and unchanged production input binding. The owned emulator is closed.
- [x] Close the Featured audit-write rollback/retry gap and freeze Android version 7. Runtime `ce1601b6f2a9c25dc3ce` passes all 82 quality stages, 515 baseline UI tests and 33 production browser journeys; the 10 affected native entry/resource cases also pass. Mobile types, isolated production release and zero-finding production audit passed.
- [x] Merge bundled PR #150 through protection as `d33dc12b`; verify all five main quality jobs and Android QA terminal success. Netlify deployment `6b171d1f03e288ddbdaf8fdb` is live; actual browser, source identity, route/API/asset and worker registration readbacks pass without customer mutations.
- [x] Compile once locally, inspect/sign version 7 with existing identity, upload once and reuse on internal and closed Alpha. Internal is available; Alpha is submitted at 100% and in Google review. Both saved tester selections contain the same existing 12-person list. Expo remote counter reads 7; zero EAS cloud builds. Public production is unchanged.
- [x] Record delivery evidence and external steps in the [release review](operations/SPONSOR-FEATURED-RELEASE-REVIEW.md), PR and DEP-044. Keep readback documentation local for the next code batch, avoiding a documentation-only deployment. Close only owned test resources; user previews stay running.
- [x] External Google approval: December 9 readback confirms Alpha version 7 Available to selected testers, released December 7.
- [ ] External: genuine tester opt-in and participation remain; internal testers must leave internal testing to receive closed builds. Physical-device checks remain deferred.

## Standalone demo showroom geography — local review batch

- [x] Inventory canonical demo points and cluster rules; select six Addis examples with location-neutral names and preserve all handles, media, products, account identities and real businesses.
- [x] Define BE-022/FE-023 standalone geography contract and author six catalog-backed town assignments. Keep dense groups and existing same-address examples intact.
- [x] Rehearse and apply a before-image/drift-checked correction only to the six marked local examples, updating discovery and reviewed owner location together without reset.
- [x] Verify stored city/region/points, city filters, stable showroom links and actual desktop/phone/Expo map interactions with synthetic tiles. Inspect source-bound screenshots; record cluster/singleton visibility and limits.
- [x] Run focused geography/fixture/type/spec checks, retain local evidence and commit the coherent review batch. Production data changes, deployment and Android builds remain held until owner admission.

Evidence and later-release boundary: [distribution review](operations/DEMO-MAP-DISTRIBUTION-REVIEW.md). Production and remote builds remain held.

## Saved Play listing parity review — December 9

- [x] Read the actual AfricMade listing and closed Alpha; verify version 7 is available to selected testers. Read saved text, images, ordering, language inventory, category and public contact without provider writes.
- [x] Download only the six current public listing assets; compare image pixels to retained version 4 captures and inspect differences against qualified version 7 native evidence. Confirm current English copy/icon and identify outdated screenshots, banner and support email.
- [x] Correct local handoff/campaign/version metadata and reconcile its old test contract; eight focused tests pass. Record exact findings in [current listing review](play-store/CURRENT-LISTING-REVIEW.md). No app changes, new build or deployment.
- [ ] Next admitted store batch: capture and qualify current native screenshots, prepare showroom-first banner/order, save corrected public support email, then verify served assets after normal reload and submit the bundled listing. No fresh AAB needed solely for listing changes.

## Current showroom narrative and support branding batch

- [x] Establish current buyer-first digital-showroom narrative, producer sign-in purpose and approved public support mailbox across runtime, listing and campaign sources. Keep legacy-package history out of current upload inputs.
- [x] Update English store description and current launch/campaign copy; retain accurate optional supply facts, account-free inquiry, producer management and direct agreement with businesses.
- [x] Prepare current showroom-first feature graphic using existing approved artwork; preserve native identity and qualify dimensions, provenance, readability and source hashes.
- [x] Change the exact Google Play public support field to africmade.support@gmail.com and independently reload it; do not change developer sign-in or SMTP.
- [x] Validate copy/assets, inspect previews and map new active materials to the current release. Keep app deployment and listing review submission bundled and held until admission.

Evidence: [branding batch](play-store/africmade/NARRATIVE-REFRESH.md). The expanded English text is saved as an unpublished Console draft; the public support email is published and independently reloaded. Graphics/PWA changes are local, with native image candidates explicitly marked for final upload qualification.

- [ ] On later store-release admission: finalize native image upload qualification, upload/reload/verify the graphic set, submit the combined listing once, and deploy the admitted web batch. No new Android binary solely for listing assets.

## Admitted combined showroom and store release

The owner explicitly admits the current local batch for push, required checks,
protected integration, web delivery, six exact production demo moves and one
Google Play listing submission. Public Android production remains unauthorized.

- [x] Freeze complete branch/base scope; qualify the five genuine native images against unchanged version 7 UI, check current provider identity and preserve saved listing/data before-images.
- [x] Run source-bound local quality/release/browser gates once; resolve actual failures and reuse unchanged native inputs without a new paid binary build.
- [x] Push the bundled PR, verify all current-head checks/protection/reviews and merge normally; verify exact automatic Netlify source and live routes/assets/functions.
- [x] Rehearse a drift-bound six-demo production transaction, then apply and read back web/mobile city filters and stable showroom links. Preserve other businesses, products, accounts and verification decisions.
- [x] Upload and independently verify the new banner and five qualified native images with the saved English draft; submit only this listing batch. Check internal/Alpha remain version 7 and public production stays inactive.
- [ ] Record final delivery/readback states without a docs-only redeploy, reconcile local main and remote, and leave a clean next-batch branch/worktree. Retain frozen artifact/evidence refs and external Google review/testing limits.

The final moderate production audit blocks the admitted batch on three css-what
advisories. Current repair: scoped optional SVG parser override under DEP-042;
verify real selector compatibility, bounded adversarial inputs and production
bundle parity before resuming protected delivery. The original 82-stage/33-journey
qualification remains evidence for unchanged UI inputs, not a clean final audit.

- [x] Apply the exact-parent parser patch and regression tests; verify clean audit,
      Android export parity and final source-bound release/remote checks.

Local qualification: 82 quality stages and 33 production-browser journeys pass
on 71788eda (runtime digest bc2c5123b631d410767d). The subsequent security
patch changes only the optional css-what lock entry, adds exact-parent override
and regression coverage, and preserves every product/UI source input. Real SVG
selectors, escaped rule delimiters, 10,000-level parse/serialization and the mobile
build-safety checks pass. Production Android exports before/after are byte-identical:
SHA-256 3585944ada4d597166e11f52163dec4ff2af22a52aba815c615cedc201d97c49,
4,217,336 bytes, 1,723 sources, no optional CSS parser modules. No new Android
binary is needed; version 7 artifact qualification is retained. Final remote
checks and live readbacks remain required before calling delivery complete.

Hosted six-demo forced-rollback rehearsal passed and an independent fresh
inventory exactly matched all six before-images. The guarded apply is prepared
but has not run. Seven selected Play assets match the admitted originals pixel
for pixel, English fields/order are independently saved and read back; publication
is tracked separately from this preparation evidence.

Final isolated release gate passes on 61007d5d after a clean locked install and
restoring the exact locked local SWC optional binary omitted by npm. All 111 build
traces pass privacy checks, production build/database/security/integration gates
pass, and production audit reports zero vulnerabilities. No waived advisories.
The subsequent delivery-documentation update changes no runtime/test inputs.
Final protected CI, Netlify delivery and six-demo apply/readback remain next.

## Post-publication Android driver touch correction

Release PR151 is merged; web/API and Google listing are published. The automatic
main Android run reached the inquiry list when its driver intended Report
business. Retain that screenshot/hierarchy and reproduce with the existing QA
client on disposable data. DEP-053 controls the driver repair; FE-050 controls
the subsequently discovered web gallery correction in the same follow-up.

- [x] Confirm footer touch coverage and distinguish actual app reachability from
      the driver accepting a covered center point; use a short owned emulator.
- [x] Reject covered coordinates, prove scroll recovery/finite failure and direct
      dock taps with controlled regressions, then replay actual native outcomes.
- [ ] Bundle the driver and web gallery fixes in the existing repair PR, retain
      every required check and Android QA, merge normally and monitor main to
      terminal. Normal Netlify delivery applies to the real web gallery change;
      native app inputs remain unchanged.
- [ ] Close the owned emulator/services, retain final source-bound evidence and
      reconcile a clean current main. Update the published release readback here
      alongside this repair, rather than another documentation-only deploy.

Local Android reproduction confirms the exact failure: Report business bounds
[506,1515]–[802,1641] have center (654,1578), covered by the inquiry dock
[524,1542]–[1049,1668]. Old coordinates open the inquiry list. The guarded driver
scrolls clear, opens Send report and cancels back on unchanged actual app code.
The existing QA debug client was reused for this observation, not presented as a
new production or exact current-native-input artifact qualification. Full repair
CI owns that later source-bound qualification. Screenshots/hierarchies and
before/after outcomes are retained privately. Local emulator5560 used a read-only
AVD instance, then was closed; only owned QA Metro/backend were stopped.
Python geometry/driver regressions, 10 focused UI pre-push cases, eight branding
contracts and 244 specification validations pass. The first local Chrome attempt
was sandbox-blocked; the same check passes with its required OS permission.

The store readback is now published, not pending: Google approved all three
listing changes; all English fields and seven verified image identities match.
Internal/Alpha version7 and the same 12-person list persist; production access is
explicitly denied. Web deploy6b1a3331a0e504dd30c1cfc2 remains the published source
0cbb3172 pending the combined web-gallery/driver follow-up below. Ordinary
DEP-052 delivery applies; every GitHub gate remains required and no new mobile
build is needed.

### Gallery finding added to the same repair PR

The repair's browser gate independently found a real web gallery resize/scroll
race at320px (32 other journeys pass). The new real-component Chrome regression
fails before the fix: a delayed resize callback restores Photo2/scrollLeft270
while the visitor returned toPhoto1. This is an application change, so the final
repair batch uses normal Netlify publication; the earlier planned Netlify-only
skip is withdrawn. No native UI, native dependency or signed-app change.
Master §8 and FE-050 describe the same intended selection invariant.

- [x] Synchronize observed/control selection before state/resize work; preserve
      player teardown and inspect web gallery at desktop/390/320 with rapid resize.
- [x] Run focused gallery/portrait/driver regressions, types/specs and appropriate
      frozen quality/full saved-owner/buyer acceptance gates on the final batch.
- [x] Update the existing repair PR around its final application+driver scope;
      require every current-head check, merge normally, verify the new automatic
      Netlify web source, and monitor final main CI before clean handoff.

The initial gallery regression fails against original code with scrollLeft270
instead of0. Synchronously recording control/scroll selection before React state
and resize work fixes it; immediate keyboard reversal uses the same latest
selection. Focused real-component Chrome regressions and portrait/replay checks
pass. FE-050/DEP-052 now govern a normal web repair release; earlier CI-only skip
plan is withdrawn for the final merge.

Final frozen local qualification: all82 quality stages, all33 production-mode
browser journeys, and the isolated production release gate pass. Production
audit reports zero vulnerabilities. Desktop/390/320 gallery captures were
inspected with an agent visual pass; no independent human review is claimed.
Final protected merge, main CI and live-source readback are recorded on
[PR152](https://github.com/falmata-tech/suqpage-saas/pull/152), which owns the
publication result without a separate documentation-only deploy.

### Native QA sponsor-card visibility follow-up

Web/API807ebfca is published and passes live gallery, map returns, public data,
settled images and all5 main quality jobs. Native main attempt1 failed at
UIAutomator dump255; the single retry exposed an actual driver failure: sponsor
controls were visible but the card was below the screen. No third blind retry.

- [x] Add a controlled before/after regression with visible controls and absent
      offscreen sponsor resource; preserve exact identity/focus/Back outcomes.
- [x] Scroll the actual sponsor resource into view with finite existing bounds,
      then match the admitted business. Run focused driver/pre-push/spec checks.
- [x] One CI-only repair PR; every current-head quality/native check and protected
      merge, then monitor exact main to terminal. Apply DEP-052's narrow Netlify
      skip only after proving application/native/package/assets unchanged.
- [x] Recheck the still-published web source, preserve both failed attempts and
      finish a clean synced main. PR153 merged as c178d55e with all quality/native
      checks passed; web/API807ebfca remains published.

The before/after controlled whole sponsor journey reproduces the same missing-
pool assertion, then passes after one scroll. Both native resource-ID forms and
finite permanent absence pass. Existing pre-push10 UI cases, all7 Python driver
groups,244 specs and workflow script checks pass. Runtime source digest remains
53d5ab8ab335bd1b9c3d, exactly the already-published807ebfca application.

### Six moved-example story references

Final PR152 media captures exposed stale Addis Ababa references in the six
otherwise-correct moved profiles. Correct only those authored city references
and prove local/published story parity against the independently reviewed town
list. Inspect hosted simulator/publication state before changing current stories;
preserve immutable history, versions, identities and unrelated data.

- [x] Update authored stories and independent destination assertions.
- [x] Verify hosted before-images, baseline/hash consistency and a rollback rehearsal.
- [x] Apply the exact demo-only correction and independently verify all six
      public web/mobile stories, matching baselines/hashes and ordinary audits.
- [x] Freeze the source and pass all 82 quality stages, 517 shared UI cases and
      all 33 production-browser journeys. Inspect settled six-story Chrome
      captures and phone Products returns, including 1440/390/320 layouts.

The owner approved the narrowed six-demo snapshot. Both the actual page-publisher
rehearsal and exact SQL rollback/apply pass in disposable PostgreSQL. Hosted
forced rollback and independent unchanged-before-image readback pass. The atomic
production correction saved six ordinary versioned publications, content events,
audits and matching simulator baselines/hashes. Historical revisions remain
unchanged; identities, products, locations and the operator pause are preserved.
Historical payload export was declined; server-only content/hash comparisons
prove all six predecessors without exporting historical content. The release PR
owns final production-release qualification, protected current-head checks,
merge and ordinary Netlify source/deploy readback. This data-only correction
requires no new Android binary; fresh Play readback confirms version 7 active
on internal/closed with the same sole 12-person list and public production off.


### Clarity, language and complete-job review (FE-049 / FE-070 / FE-026 / FE-082)

Owner request, December 12: review web and Expo for confusion, natural simple
language, narrative, hierarchy, placement and functional bugs. Treat structural
uncertainty as a task-flow problem before adding explanatory copy. Keep this
batch local; no release PR, remote builds or publication is admitted yet.

- [x] Reconcile all current routes/screens and task variants. Inventory English,
      Amharic, Afaan Oromo and Somali copy; retain inactive catalogs and literal
      merchant data. Record real jobs separately from route coverage.
- [x] Exercise visitor discovery/Featured/showroom/product/inquiry/install and
      producer entry/setup/account/editor/verification/Inbox/Support journeys.
      Review staff/admin queues, records, contextual edits and returns on web.
- [x] Reproduce confusing labels, misplaced actions, misleading narratives and
      failures at desktop, narrow phone and active languages. Classify each
      finding and trace siblings; preserve evidence before implementation.
- [x] Update controlling acceptance scenarios before the smallest coherent
      repairs. Fix hierarchy and interactions at their shared owner; author
      concise natural meanings across active languages without translating data.
- [x] Regenerate catalogs; verify real Chrome/Expo tasks, Save/reload, Cancel,
      Back/drafts, errors and relevant private/public stored outcomes. Use a
      short owned emulator session only for affected native behavior/visuals.
- [x] Refresh the five local Play screenshot candidates after the native
      Showrooms rename; inspect genuine unedited frames and update source
      provenance without implying a version7 rebuild or uploading assets.
- [x] Inspect settled current-language states and record a source-bound visual
      decision. Run focused regressions during iteration, then a source-bound full
      quality/production-browser qualification after the batch is ready.
- [x] Prepare only the reviewed batch for one local commit and provide
      reproducible findings,
      completed jobs and remaining coverage/language-review limits. Hold deploys,
      signed builds and uploads for the owner's batch-publication instruction.

Verification: all82 quality stages pass;523 UI regressions and a fresh33-journey
production Google Chrome run pass. Mobile checks and Android export pass; five
current native listing frames are inspected. Synthetic fixtures and disposable
acceptance providers are cleaned up; the owned emulator is closed. The full
[review record and limits](../specs/TRACEABILITY.md) distinguish route inventory,
completed jobs, failed attempts, source-delta qualification and publication hold.


### Production-volume follow-up — visitors and showroom owners (BE-070 / BE-054 / BE-027)

Owner request: check the reviewed batch again for hundreds of visitors and
producers relying on discovery and making their showrooms public. Keep the
emulator off for API/database work and retain the bundled publication hold.

- [x] Preserve the clean source baseline and existing source-matched checks;
      inspect current capacity evidence and production runtime boundaries.
- [x] Qualify an isolated 500-showroom/10,000-product catalog with popular and
      varied concurrent reads, mixed web/mobile production HTTP and producer
      transactions. Record successful outcomes, failures and latency separately.
- [x] Reproduce any bottleneck and trace sibling adapters/query plans; update
      controlling scenarios before coherent repairs. Retain tenant, visibility,
      version, idempotency and existing domain/connection/timeout limits; the owner
      approved a separate 250/minute native setup pre-auth guard on December 12.
- [x] Verify signup, owner edits/publication, inquiry/readback and responsive
      browser jobs relevant to repairs; distinguish verified-setup throughput
      from external OTP/email delivery and local from hosted capacity.
- [x] Include the production-browser finding in this batch: reserve header space
      for the map-return drag handle, remove duplicate browser search clearing,
      and verify actual phone/desktop interaction and native sibling coverage.
- [x] Freeze fixes, run necessary focused/broad gates without competing timed
      probes, clean only owned fixtures, record limits and commit this follow-up
      locally. No push, hosted load traffic, provider changes or publication.


### Layered discovery and production experience follow-up — FE-065 / FE-053 / FE-049

Owner request (December 13): another cross-platform UI/bug/placement/structure
review, a layered map/product swap, and considered public-page graphics. Baseline
`3a63d274`; keep existing provider/device deferrals and publication hold.

- [x] Reconcile current web/API/mobile routes with the previous outcome ledger;
      inspect public and role screens at desktop/phone sizes and record concrete
      findings separately from page coverage. Reuse unchanged saved-outcome tests.
- [x] Implement the FE-065 layered deck on web and native: narrower front view,
      visible rear edges/label, dedicated swipe/tap target, smooth interrupted
      animation and reduced motion. Preserve map gestures, feed scrolling,
      filters, camera, return state, focus and inactive-pane isolation.
- [x] Review public-page hierarchy and graphics; improve demonstrated weak spots
      with restrained authored graphics/approved assets where useful. Preserve
      truthful examples, meaningful content and coherent web/native presentation.
- [x] Verify sibling flows, narrow/large-text/landscape/keyboard layouts and four
      active languages in actual Chrome/Expo; group relevant Android scenarios
      and a short motion recording, inspect results, close the owned emulator.
      Include filled-list action clearance and localized picker-failure recovery;
      fresh native system-picker Cancel and fixture SQL readback pass.
- [x] Freeze and visually qualify the batch, refresh affected genuine listing
      frames, run focused/full/release/browser gates once, inspect stored outcomes,
      clean owned fixtures, update traceability and commit locally. No push, remote
      CI, hosted writes, cloud build or publishing in this task.
      All 82 stages are qualified across source-compatible runs; fresh release,
      35 production-browser tests, mobile gates and Android export pass. The
      [review record](operations/LAYERED-DISCOVERY-AND-LAUNCH-REVIEW.md) preserves
      initial failures, repeated affected checks and signed-release limits.

### Complete copy and visual review — FE-049 / FE-070 / FE-053

December 13 owner request: inspect every platform-owned word, visible/hidden
state and visual surface, improve concrete issues for Ethiopian/East African
visitor, producer/owner and staff tasks. Baseline `3095b962`; publication held.

- [x] Inventory source text, catalog/alias usage and active routes; review wording,
      narrative, punctuation, errors, labels and current visual evidence. Separate
      literal business data, retained designs and private diagnostics.
- [x] Fix demonstrated terminology, translation, invitation and visual problems
      across siblings; preserve behavior, public/private meaning and permissions.
- [x] Exercise changed web/Expo journeys, hidden/error/dialog states and all active
      languages; inspect narrow/large-text layouts, authoritative outcomes and
      relevant native states, then close owned native sessions.
- [x] Freeze and record an agent visual decision; run appropriate focused and
      full batch gates, document coverage and language/native limits, clean owned
      fixtures, restore previews and make one scoped local commit. No publishing.

### Homepage stability and bundled release — FE-065 / DEP-027 / DEP-044 / DEP-052

- [x] Reproduce the reported refresh, identify its initiator and compare local
      web, Expo and the current live site.
- [x] Fix invalid-link recovery across web and mobile. Verify idle homepage
      stability, browser navigation and invalid-link recovery in actual Chrome.
- [ ] Requalify destination and content skeletons on phone and desktop web,
      Expo and installed Android. Exercise pending, retry and settled states
      without hiding a usable current page.
- [ ] Freeze the batch, assign the next unused Android build, pass local and
      protected GitHub checks, and verify the automatic Netlify publication.
- [ ] Qualify the signed Android bundle and publish it to the existing Internal
      and Closed tracks with the same tester access. Record actual track states.

### Market rear-card switch — FE-065 / FE-053

- [x] Identify the two competing labels and the hidden horizontal gesture in
      the web and native controls. Define the visible destination and upward action.
- [x] Implement the matching destination, upward cue and gesture on both clients.
      Keep tap/keyboard switching and the mode buttons in compact layouts.
- [x] Verify tap, lift, cancellation and state retention in narrow and desktop
      Chrome and Expo. Retain the startup ANR from the Android QA retry and
      the outstanding installed gesture check for release admission.
- [x] Record the focused evidence and commit locally for the next review batch.

### Prevent the recurring local preview reload — DEP-027

- [x] Capture the browser reload signal and disable Turbopack's persistent
      development cache.
- [x] Restart the preview with desktop, phone and Expo tabs open. Verify the
      demo catalog and one full polling interval with no repeat reloads.

### Example visibility — FE-023 / FE-053 / FE-065

- [x] Identify public demo flags, private starter workflows, and seeded inbox
      provenance. Place the visitor preference in Marketplace filters.
- [x] Implement reversible visibility and compact example badges on web and Expo.
- [x] Verify both visibility states, search and pagination, private starter
      isolation, and preference persistence.

Local Chrome covered Marketplace, Featured, account settings, signup starters,
the staff inbox and admin lists. The four active languages passed on web and
Expo at phone widths, using synthetic map tiles. PostgreSQL verified that real
records and replies survive the filter. The local production-mode build passed.
The disposable acceptance stack timed out during startup. The focused acceptance
journeys passed on the running development stack. Installed Android and rollout
are pending batch release.

### Market horizontal swipe and action row — FE-065 / FE-053

- [x] Trace the repeated destination label and the empty inquiry clearance.
- [x] Replace the lift with directional drag feedback and combine both actions.
- [x] Verify pointer, touch, cancellation, keyboard, layout and inquiry access.

Installed Chrome verified both directions in the four active languages on web
and Expo. The local acceptance checks covered reduced motion, short viewports
and the inquiry drawer. The Chrome replay also opened Featured with a saved
inquiry and returned to the active Market search. The installed Android QA
client passed left and right swipes and opposite-direction cancellation after
relaunch and a longer swipe. Browser and Android checks used synthetic tiles.

### Market toolbar and floating inquiry — FE-065 / FE-053

- [x] Trace the redundant rows, platform gesture support and inquiry placement.
- [x] Float the selector at the bottom, offer saved toolbar placement and restore the floating inquiry.
- [x] Verify swipes, saved placement, canvas clearance and inquiry access in the local previews.

Chrome exercised touch swipes and clicks, reduced motion, desktop and phone
layouts, the saved toolbar choice after reload, and short screens with enlarged
text. Web and Expo previews covered English, Amharic, Afaan Oromo, and Somali.
The map and search remain mounted when switching, and opening the inquiry list
leaves the map height unchanged. The installed Android QA app stalled before
Market loaded. The emulator and its temporary Metro server were stopped.

### Example visibility release review — FE-023 / FE-053 / FE-065 / DEP-044

- [x] Remove the extra page refresh during Marketplace visibility changes and cache the two default browse variants separately.
- [x] Wait for the saved preference before starting Android and Expo discovery reads.
- [x] Verify PostgreSQL signup and example isolation, browser visibility switching, and Android swipes and example restoration.
- [x] Prepare version 9 release notes, English listing copy and five inspected Android screenshots.

The native walkthrough recovered from a System UI stall on warm launch and
completed on fictional local catalog data. The signed version 9 artifact and
provider rollout have separate verification records. The target tracks are
internal testing and closed Alpha.

### SEO and shared-link launch audit — FE-071 / FE-053 / DEP-049

- [x] Read existing indexing eligibility, sitemap, metadata and app-link contracts.
- [x] Check live crawler HTML, robots, sitemap and public Android association.
- [x] Fix shared Market URLs losing geographic and supply criteria in Android.
- [x] Verify denied inputs, cold/warm parsing and existing public link routes.
- [x] Record prioritized launch actions and distinguish tested from pending items: [public launch checklist](operations/PUBLIC-LAUNCH-CHECKLIST.md).
- [x] Commit the reviewed batch, deploy web and submit admitted Android testing releases.
  PR #157/main `463de947` and the matching live Netlify source are verified.
  Internal 10 is available; Alpha 10/listing changes are submitted with Google
  checks/approval pending. [Current receipt](../specs/deployment/DEP-044-google-play-testing-rollout.md#december-15-seosearch-release--android-version-10).

### Showrooms and Products shared search — FE-065 / FE-053

Owner admitted this SEO/search batch for web deployment and Android test-track
publication after local verification. Keep one frozen release and use existing
internal/closed Alpha tester lists.

- [x] Replace selector labels with Showrooms / Products in web, Expo and native.
- [x] Widen and pad localized selectors after the owner's Oromo screenshot; actual Chrome web/Expo at 320/390 in all four active languages verifies one-line labels and clearance from a populated inquiry launcher. Toolbar, short-screen and enlarged-text fixtures pass.
- [x] Match published product text in showroom search and retain one-offering filter consistency.
- [x] Verify search/filter transfer, typo suggestions, private/example exclusion and bounded reads.
- [x] Review real Chrome desktop/phone and Expo layouts in all active languages.
- [x] Run focused and required release gates, update store presentation when affected.
  PR #157 and main Quality/Native Android QA pass. English listing copy and the
  current discovery image are saved for Google review. Current native QA discovery → product → showroom → About → producer login passes; the refreshed discovery capture is inspected and source-bound. Android startup/typing driver failures are retained separately.
- [x] Deploy web, produce one signed Android build, publish internal and submit closed Alpha; read back each result.
  One local compilation and one AAB upload, reused for Alpha. Both tracks retain
  the same selected 12-person list. Google approval is external and pending.
- [ ] Confirm Alpha 10 and the updated listing are available after Google approval.
  Console currently reports Changes in review; do not announce closed availability yet.
