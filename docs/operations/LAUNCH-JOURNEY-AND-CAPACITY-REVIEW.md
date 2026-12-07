# AfricMade launch journey and capacity review

Local review batch, December 7, 2026. Publication remains held. This extends the
[hierarchy review](WORKSPACE-HIERARCHY-REVIEW.md) with actual concurrent traffic,
runtime-role database checks and fresh route/screen inspection. It does not
replace agreed deferrals with new launch requirements.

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
