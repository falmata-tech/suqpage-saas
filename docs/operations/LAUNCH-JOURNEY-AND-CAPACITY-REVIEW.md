# AfricMade launch journey and capacity review

Local review batch, December 12, 2026. Publication remains held. This extends the
[hierarchy review](WORKSPACE-HIERARCHY-REVIEW.md) with actual concurrent traffic,
runtime-role database checks and fresh route/screen inspection. It does not
replace agreed deferrals with new launch requirements.

## Production-volume follow-up — December 12, 2026

Current local batch: BE-070 / BE-054 / FE-065, based on `cc23bd5c`.
Publication remains held. All 82 quality stages pass, including 528 UI tests with
no skips. The local release gate and final source-current 12-test production
Chrome/API replay pass. The measurements below are local outcomes, not projected
hosted throughput.

Two launch-capacity defects were reproduced and repaired. A valid varied-search
burst failed 62/100 connection acquisitions. Public discovery now joins identical
running SQL by its complete SQL/bindings and shares bounded adjacent-page reads.
Filtered product spelling keeps its eligibility predicate before the nearest
candidate limit and retains the indexed probe at launch scale. Existing exact
matching, ranking, facets, 12-card pages and private/excluded boundaries remain.
The ordinary four connections, five-second acquisition and eight-second statement
limits are unchanged. BE-070 owns the finite sharing contract.

The native route also rejected 50/100 legitimate verified setups on one network
because its general write bucket ran before signup admission. The owner approved
a separate 250/minute pre-auth setup guard on December 12 after automatic review
requested that specific decision. Tests retain 3/email/hour, 250/shared-IP/hour,
50/minute for other native writes and a finite unauthenticated guard. No provider
setting or hosted credential changed.

Production Chrome screenshots revealed the map-return handle covering part of
an inquiry control. Web/native reserve heading space above product cards while
keeping the independently mounted drag handle, camera state and inactive-pane
accessibility boundaries. Native short viewports reclaim introduction space.
Web search has one clear icon. FE-065 owns these interaction rules.

| Qualified local scenario | Observed outcome |
| --- | --- |
| Initial catalog | 500 public businesses, 10,000 products, 9,500 published non-service products. Every disposable fixture is isolated from retained local/hosted data. |
| Public adapter: 100 distinct criteria combinations, 10 matching queries across 10 pages | 0 failures; full-gate p95/max 6,013ms. Exact independently ordered page IDs, counts and page boundaries checked. This is a burst of 100 requests, not a 100 requests/second claim. |
| Mixed adapter work: 100 visitors and 100 verified setup transactions concurrently | 0 failures in 3,507ms; 100 unique complete private workspaces, 100 users/identity links and 300 starter products. Visitors retain the 9,500-product public result. |
| Production Next HTTP: 100 concurrent, 50 web / 50 native | 100 passed; 80 product reads and 20 map reads. p95 10,177ms, max 10,180ms, batch 10,202ms. Exact ordered pages, counts, current 200-marker map cap and four-slot pool checked. |
| Production native HTTP: 100 confirmed provider accounts, 100 concurrent setup requests, one IP | 100 passed in 4,353ms. Real local Auth account lookup/JWT verification and exact stored workspace uniqueness checked. |
| Actual owner API jobs after setup | All 100 owners edit their three products, save business details/story/contacts and publish: 100 active showrooms, 100 publications and 300 publicly searchable products. Ten owner jobs active at a time across 20 networks; full publication batch 56,864ms. Other-write throttling remains enabled. |
| Mixed HTTP owner jobs and visitors | 100 public reads launched alongside owner editing/publication jobs; all pass, p95 3,105ms and max 3,113ms. This is one burst, not sustained load or measured publication-commit overlap. |
| Public visibility | None of the new showrooms appears before publication. Both actual public adapters expose the expected businesses/products after publication. |
| Production Chrome/base integration replay | All 33 maintained journeys plus the two capacity jobs pass, 35 total in 7.9 minutes. Backend-matched replay precedes the narrow header-placement adjustment. The final source-current replay separately passes all 10 affected search/API journeys and both HTTP capacity jobs, 12 total in 3.3 minutes. |
| Final affected UI | 20 visible installed-Chrome web/Expo states in English, Amharic, Afaan Oromo and Somali; desktop 1440px and phones 390px/320px. Real controls, map return, retained query and clearing checked. Agent inspected representative narrow screenshots. |
| Actual Android UI delta | Existing `com.africmade.qa` development client with current Metro JS: six inspected states covering products, map return, search/keyboard, detail/system Back, 1.5 text scale and landscape. Settings restored; owned emulator and native Metro closed. Not a new signed release. |

The local release gate passes its production build, 111 output trace checks,
server/data/security/owner validations and production dependency audit (zero
findings). Its HTTP smoke is delegated to the separately run source-current
local production browser/API job, using the existing delegation flag; this is
not remote CI evidence.

The affected Play product-search screenshot is refreshed as a genuine, unedited
1080×1920 Android frame. The other four listing frames were inspected again and
reused because their visible/shared source inputs are unchanged. The manifest
binds all five to reviewed sources; the identity gate passes. Capture-driver
readiness, placeholder and retained SDK-setting assumptions were corrected;
Android cold-start qualification remains outside this warm-state evidence.

Native capacity accounts were created confirmed through the disposable provider's
admin API. Short-lived local test JWTs were signed in memory and independently
accepted by that provider before normal HTTP calls. Signing material/tokens never
enter app code, logs or versioned evidence. This qualifies verified setup and
owner work; it does not qualify OTP issuance, email delivery, refresh/revocation
throughput or the hosted plan. Existing actual OTP/browser journeys run separately.
No provider quota was increased.

These measurements use one local Next process and loopback Supabase, on a shared local
machine; timed probes were run sequentially. They do not measure
serverless cold-instance fan-out or hosted connection capacity. Public tiles,
Gmail SMTP, paused monitoring and physical-device work retain their agreed scope.
No push, hosted load test, deployment, cloud build or Play upload occurred.

Mobile type, render-boundary, build/dependency/media and app-link checks pass,
as does the local Android Hermes export. The focused native layout suite passes
all 34 cases. No cloud build or new binary was needed for this qualification.
Independent cleanup readback finds zero temporary test schemas, no disposable
browser containers/root and no test-time API/native Metro/emulator remaining.
Fresh development previews are restored afterward at web/API port 3102 and Expo
web port 8082; the emulator stays off.
The existing retained local/hosted showroom records were not reseeded or replaced.

Protected receipts, initial failures, plans and screenshots are under
`.local/launch-capacity-followup/`. Invalid numeric-substring fixture expectations,
an obsolete 96-marker expectation, tiny-catalog planner assumptions, a too-long
macOS socket path, a cross-VM array comparison and unsupported pseudo-element
introspection were classified as harness failures. A fresh generated Next cache
and external preview log resolved observed development hot-reload churn. None
justified weakening application budgets, permissions or result checks.

Frozen production-input digest (709 files):
`b9d967575d70da436b05993f202bb419ca92972b0217e040d8302b6fe6621dc5`.
The source receipt records the hash algorithm and eight changed runtime/UI inputs.
There was no independent customer, second-agent or fluent-language review.

## December 7 baseline qualification

## Findings and repairs

| Reproduced problem | Bundled repair and observed outcome |
| --- | --- |
| Simultaneous popular searches exhaust database connection waits. An isolated 500-business / 10,000-product probe failed 85/100 requests. | Primary taxonomy selection is set based. Identical public queries join only while running, including cold default browse; settled arbitrary searches are not cached. Personal exclusions/custom readers/explicit times bypass sharing. The in-flight map has 64 keys. Default pool remains four; timeouts are unchanged. |
| Web setup rejects the sixth different verified producer on a shared IP; native uses another quota. | Both share three attempts per normalized verified email per hour, checked first, and a separate 250-attempt shared-network ceiling. Concurrent abuse, ceilings and uniqueness remain enforced. |
| A response lost after workspace creation leaves its handle unavailable on retry. | Web reads fresh authenticated no-store setup status; native reads its existing session endpoint. Confirmed creation opens the existing workspace. Incomplete/unavailable status preserves input and the original error. No repeated write or duplicate business. |
| Phone setup reserves a 420px mostly empty introduction and repeats setup headings. | Content determines introduction height; the form starts with one Business details heading. The first editable field stays above navigation at 320px/390px in all four active languages. Desktop retains two columns. |
| Missing web pages/private previews leave a generic dead end. | Localized missing-page recovery offers a real public Market return. Noindex and private-record denial remain. Connection errors retain their separate Retry action. |
| Hosted visit cleanup repeatedly fails with permission denied. | Its SELECT FOR UPDATE requires UPDATE privilege absent from the intentionally restricted visit table. Bounded expiry selection now relies on DELETE's normal locking. A runtime-equivalent local role deletes at most 500 expired rows per call, retains current rows, and remains unable to UPDATE. No grant or hosted configuration change. |
| The Expo business editor crops a saved logo into a wide banner. | Logo previews use contain fitting, including picked raster images; product/cover defaults remain. Real Expo navigation and settled phone screenshots show the complete identity asset. |

## Measured traffic and saved outcomes

All traffic below targeted loopback services and disposable schemas, not hosted
Supabase, SMTP, customer notifications or public tile providers. No EAS/Play
build or upload was requested. Synthetic raster tiles were intercepted locally.

| Scenario | Result |
| --- | --- |
| Popular product searches: 100 concurrent, six criteria combinations, 500 businesses / 10,000 products | 0 failures; p95 4,446ms, max 4,447ms in the final isolated database/public-adapter gate (earlier focused run: 1,538ms/1,539ms). Counts and 12-card pages agree for ordinary/made-to-order filters. |
| Distinct search pages: 20 criteria, five active at a time | 0 failures; max 4,668ms in the final gate (earlier focused run: 3,882ms). This does not qualify a 100-distinct-query burst. |
| Real HTTP: 100 concurrent, 50 web / 50 mobile, same synthetic catalog | 0 failures; p95 3,425ms, max 3,429ms. Actual API counts and page lengths checked. Next development adapters were compiled before measurement; this is not a production hosting benchmark. |
| Real HTTP default browse: 100 concurrent across both adapters and scopes | 0 failures; p95 3,655ms, max 3,659ms on the ordinary local example catalog. |
| Real HTTP setup: 24 simultaneous verified identities, 12 web / 12 native, one network | 24 complete distinct workspaces in 4,227ms. A 25th identity finished through actual Chrome; its committed response was deliberately dropped and fresh status recovered the same saved workspace. |
| Maintained signup integrity/abuse tests | 25 shared-network workspaces; only three of ten concurrent same-principal attempts admitted; only 250 of 251 distinct-principal attempts admitted at the network ceiling; five competing identity/handle writes create one additional workspace. |
| Runtime-role visit retention | Former locking SELECT is denied at the table boundary. Repaired cleanup removes 500, then the remaining expired rows, preserves all current hashes, is repeatable, and does not permit UPDATE. |

The first taxonomy-only probe still failed 80/100 raw concurrent searches;
query tuning alone did not resolve repeated work. The adapter boundary and its
negative sharing cases therefore have executable regressions, rather than an
assertion about the exact spelling of a cache guard.

## Route, screen and task evidence

The [fresh route ledger](LAUNCH-JOURNEY-ROUTES.md) reconciles 69 web page templates,
35 HTTP route templates and 15 Expo screen files. The screen sweep separately
records 78 web role/query states, 20 retired/denied boundaries, 42 Expo states,
76 API read/denial checks, canonical report records/return journeys and the new
setup/recovery jobs. These are different kinds of evidence, not a summed count
of completed business jobs.

Actual Google Chrome reviewed desktop 1440px and phone 390px/320px. Main-content
Axe checks and document overflow checks passed for the settled reviewed states.
The agent inspected the phone screenshot sheets across visitors, owners,
support, operations and administrators. Current report queues remain read-only
collections with record-level decisions. Existing grouped account/showroom,
product, staff and support tasks were retained. Demo-only producer verification
and the SEO directory's intentional exclusion of examples are not missing-data
defects. Fresh actual verification/owner/staff jobs remain covered by the full
production acceptance gate below.

Extra real journeys verify:

- Expo waits for actual map data/markers, searches the exact producer name,
  opens its showroom, returns with search/map retained, and opens product search.
- Products → Edit → Products → Add opens an empty product draft. The current
  editor starts at Product details; an older driver expected its overview title.
- Administrator and operations report queue → canonical record → Back retains
  a nondefault Unassigned filter. Default Active is canonically omitted from URLs.
- Missing-page recovery returns visitors/owners to a usable Market in all four
  active languages, retaining noindex and showing no private video/record.
- Native setup component tests cover committed, incomplete, malformed and failed
  status reads, retaining details and never automatically issuing another write.

Runtime/UI digest: `5628087ed50fd4bbaee9` over 699 production inputs, including
new files and the package command manifest. The code is unpublished. Private
screenshots, initial failures, measured JSON receipts and UI drivers are retained
under `.local/launch-admission/`; they are synthetic local evidence, not assets.
No separate human/agent reviewer or fluent-language reviewer participated. This
agent checked requirements, denied counterexamples and authoritative outcomes
separately from implementation assertions; that is not independent user research.

## Hosted read-only investigation

Production target was independently matched to the mobile release policy:
AfricMade `sjeiiqxgscuqajpgddcc`, active/healthy. Metadata showed a 60-connection
database ceiling, application schema 89, 15 observed connections at the initial read, and the existing
Auth maximum of ten database connections. This snapshot does not measure burst
capacity or prove an active deployment's pool configuration.

Last-24-hour aggregated logs exposed 1,438 runtime DELETE permission errors on
`showroom_network_visits`. Targeted privilege metadata and the limited-role local
regression identified the locking-read defect above. The published worker still
runs the older code until an explicitly admitted batch deploy; no hosted grants,
Auth/SMTP settings, records or migrations were changed during this review. A
bounded aggregate read found 53 retained daily keys and zero expired keys; this
was a failing cleanup operation, not an observed retention overrun.

Advisor coverage was complete for security/performance/health. The password
protection warning remains separate from normal OTP-only account entry and its
review-account exception. Informational connection-allocation, foreign-key/index
and simulator-run notices are not evidence of a reproduced launch-path failure;
no bulk index creation or permission expansion was performed.

## Cleanup

Final read-only local aggregates found zero audit-owned HTTP/layout Auth
identities, visit-test roles or HTTP schemas. All 66 example showrooms remain.
Disposable acceptance services and their private temporary directory were
closed by the successful acceptance runner. Existing owner previews remain
available; no unrelated session or emulator was stopped.

## Failure classification and gate reuse

The initial precheck caught an obsolete exact-source cache assertion; executable
public-adapter regressions now prove sharing and its private/filter exclusions.
The first full quality pass completed stages 1–19, then the unchanged 2.5-second
legacy search budget failed while a production build and another local test
were competing for resources. After those jobs finished, stage 20 passed at
its original budget. A later narrative check still required the removed
duplicate signup instruction; its assertion now enforces FE-038’s single
Business details form heading and rejects the retired repetition. Static script
validation passed before execution. A digest comparison proved this was the
only subsequent test-input change, with all runtime inputs unchanged; the
45-stage passing prefix was retained and the chain resumed from stage 46. No latency threshold,
pool limit or timeout was relaxed.

## Gate status and limits

The production build and all 31 acceptance journeys passed (6.0 minutes, zero
skips). All 512 shared UI regressions passed without skips (7.2 minutes). Native
API/contracts, rendering, mobile types, release configuration, media
checks and the local Android JavaScript export passed. Production dependency
audit reports zero advisories. All 82 quality stages passed: 19 initial stages,
26 source-matched stages in the first resume, then 37 after correcting only the
stale narrative assertion. The runtime digest is unchanged; both resume
receipts and final test-input digests were checked. No remote CI, release,
deployment or Play publication command ran.

No unrepaired, reproduced launch blocker remains within this local qualification.
The bundle is ready for review and release admission. Hosted rollout/readback
remains part of the separately admitted release, including replacing the failing
visit-cleanup code.

Defined local traffic passed; arbitrary traffic or hosted email/compute capacity
is not certified. Community tiles, Gmail SMTP arrangements, the paused monitor,
physical-device/iOS qualification and publication retain their agreed boundaries.
The emulator stayed off: changed native behavior was a recovery decision and
image fitting, qualified through real Expo and controlled native render/lifecycle
ports. Prior Android evidence covers unchanged native map, Back and image paths;
this review does not claim a newly installed signed Android artifact.
