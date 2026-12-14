# Layered discovery and launch experience review

December 13, 2026. Local batch based on `3a63d274`; publication remains held.
FE-065, FE-053, FE-070 and FE-049 govern this review. The final UI is locally
qualified; the local quality, release, production-browser and mobile gates pass.

## Fixed findings

- Web and native discovery now use two retained cards with a narrower foreground,
  visible rear edges and a labeled switch. Dedicated swipes exchange depth;
  tap/keyboard alternatives, interrupted/cancelled motion, reduced motion,
  independent filters, map camera and product scroll are preserved.
- A saved inquiry covered the rear-card switch. Both platforms reserve a measured
  action lane only while eligible items exist. Empty lists preserve the canvas.
- An empty short web workspace could place the switch partly beneath navigation.
  The controller now measures the actual available height; compact views use the
  mode selector. Short landscape uses concise copy. Very large text can scroll
  to a usable map, and height-only/text changes restore the fitted layout.
- Native landscape broke Category inside the word. Direct native filters now
  require 960px of usable width. Short decks and enlarged native text also avoid
  spending scarce space on a fixed-height rear strip.
- A warm QA reload session exposed a raw ImagePicker exception. A fresh native
  activity opens the real system picker and Cancel returns safely. Launch errors
  now show translated retry/save-before-reopen guidance, retain current content
  and release the busy state. No upload or success is invented on Cancel.
- About gains a restrained authored vector illustration on web and native. It
  depicts a digital showroom, with no producer/customer/verification claim.
  Existing text, audience tabs and real actions remain; the art is decorative.

## Scope and actual outcomes

The inventory reconciles 69 web page files, 35 HTTP route files and 15 Expo screen
files plus native intent. On the baseline, installed Chrome covers 78 maintained
web role/query states at 1440/390/320px with no page failure, horizontal overflow
or main-content Axe violation. Seven phone contact sheets and representative
full images were inspected. The newly identified canonical report-detail route
has four role captures; 20 retired/denied boundaries retain expected statuses.
These are route/render checks, separate from completed business jobs.

The Expo sweep attempts 42 visitor/owner variants and captures 41. Its sole stop
is a stale `Page handle` expectation; the actual owner journey replays the
current `Showroom link` screen and Cancel. Eight phone top/bottom contact sheets
and targeted full frames were inspected. Staff/admin remain web workspaces.

Changed-view review covers 36 Chrome/Expo poses and 72 map/list states in all
four active languages, plus both About audiences. After the final web correction,
40 actual Chrome poses / 80 view states additionally verify empty/filled inquiry
lists, short portrait, landscape and enlarged text, with visible-area and centre
hit tests. Empty-list height-only recovery passes in all four languages. Web
Discovery (38), short CSS/layout (3) and native component/RNWeb (36) tests pass.
Unchanged native inputs retain the earlier Expo/Android evidence.

Installed Android QA exercises tap/interior swipes, keyboard/system Back, detail
return, task resume, 1.5x text, landscape, owner section navigation and guarded
Cancel/Keep/Discard. An anonymous motion recording and extracted frame sequence
were inspected; this is not a release frame-rate measurement. The actual system
photo-picker Cancel is checked after a fresh activity.

One private synthetic owner has three starter products. The real Expo journey
signs in through local email code, uses product/order/unit sections, checks
Keep/Discard and saves a name/price. Independent SQL confirms cancellation kept
prior data and Save persisted the intended name and 14900 minor price units.
Android Discard leaves those stored values unchanged. The workspace, products,
links and Auth identity are removed with readback; retained example content and
privileges are unchanged.

## Source and gate qualification

Final runtime/UI digest:
`0a50e79a65e0026f88dd5a0f9e11c2a607bdcfe96639789dfb5cc72c20d69ad9`
over 711 sorted inputs. Protected receipts are in `.local/layered-launch-review/`;
preview captures remain outside the watched tree in `/tmp/africmade-layered-*`.

The initial quality command passes stages 1–43, then finds two stale native test
adapters missing the new helper export. The corrected adapters re-export the
real helper; their focused cases pass. The repeated full UI gate passes all 532
tests with zero skips. The final recovery-copy delta changes only the failure
literal and its translations; all existing locale values remain unchanged.
Media failure/Cancel/retry and localization checks repeat on that source.

The final web correction changes only DiscoveryWorkspace and its two stylesheets.
All other backend/native runtime inputs are byte-identical. Affected web tests
and real-API boundary cases repeat before further broad gates. The prior 43
passes and the unaffected portion of the 532-test pass are source-qualified;
stages 45–82 and the release/browser/mobile gates use the final frozen digest.
Release HTTP smoke is delegated to the source-current local production-browser
API run; no remote CI is implied.

All 82 quality stages are qualified across the recorded runs above, including
38 fresh remaining stages on the final digest. This is not a claim that the
initial single `npm run check` invocation exited successfully. The fresh release
gate passes with zero production dependency vulnerabilities. All 35 actual
production-browser tests pass with zero skips, unexpected results or retries.
Current production phone discovery and administrator captures are inspected.
Mobile typecheck, rendering boundaries, build safety/media checks and all eight
link tests pass; the Android Hermes export succeeds. No cloud build credit is
used. An export does not qualify a new installed signed binary.

Two genuine unedited 1080×1920 Android listing frames are refreshed. Three
unchanged-visible-source frames are re-inspected. The screenshot manifest binds
image/source hashes, provenance, the held listing and signed-binary limits.
The owned emulator/native Metro are off and original OS settings/size restored.
Final local readback finds zero test/QA schemas and zero remaining task-owner
Auth identities. Disposable acceptance containers are gone; normal local
Supabase services are retained. Web/API3102 and Expo8082 previews are restored.

## Classified stops and limits

The initial dev sweep hot-reloaded repeatedly. A fresh generated cache and
external capture output stabilize its bounded retry; neither is asserted as the
sole cause. A geometry probe measured an animation in progress; subsequent
checks observe the actual settled state. Initial API compilation also exceeded
a five-second assertion, then passed with bounded readiness. Original receipts
are preserved. A fixture setup preflight did not execute before correction.

Native harness stops include an Android-edge Back gesture, development URL
reload instead of task resume, and launcher-home instead of the explicit app
bundle. Interior swipes, actual task resume and fresh system-picker Cancel pass.
The visual checkpoint is reopened when the short empty-list screenshot reveals
clipping: the old geometry assertion used card bounds rather than visible
navigation. This is corrected before any production build; the permanent browser
workflow now requires visible-area/hit-target and height-only checks.

Synthetic tiles qualify application behavior, not external map-provider health.
Existing backend capacity evidence is reusable for unchanged backend inputs;
local bursts do not qualify hosted/serverless or OTP/email throughput. No second
agent, customer or independent fluent-language reviewer participates. The native
client is the existing QA development binary with current JS, not a new signed
release, physical device, iOS or signed cold-start qualification.

Gmail SMTP, map-provider, paused-monitor and physical-device deferrals remain.
No push, remote CI, hosted write, cloud build, deployment or Play upload belongs
to this task. Publication stays held for the bundled release.
