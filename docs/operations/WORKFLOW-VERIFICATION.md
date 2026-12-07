# AfricMade workflow verification

A page loading is route evidence, not proof that a user finished a job. Pair the
route inventory with actual transitions and authoritative saved/rejected outcomes.
This workflow is local-first under DEP-002; it grants no publication or hosted-write
permission. Keep fixes in the existing review batch until explicitly admitted.

## One bounded pass

1. Freeze a candidate and reconcile every Next page/route and Expo screen entry.
   Expand dynamic owner sections, query tasks and mobile API dispatch paths.
   Assign visitor, owner, staff, operations and administrator expectations from
   current specs, not from whichever response the implementation happens to return.
   Retired transport/Tracking must remain unavailable. Mark missing fixtures and
   untested states explicitly; never count a denial as the positive workflow.
2. For each user job identify renderers, adapters, domain rule, stored result,
   public/private projections and sibling screens before editing. Verify one
   real fixture before multiplying widths, languages and roles.
3. Reproduce failures and classify product, stale contract, fixture, environment
   or harness. Preserve the first result. Correct test expectations only against
   the current owner decision/spec and independently observable outcome.
4. Fix the smallest coherent cause across siblings. Verify Save and reload,
   Cancel without writes, uncertain response/idempotent recovery, transient-read
   draft retention, fresh permission checks and public/private separation where
   relevant. Match operation/record identity, not only editable names.
5. Replay the complete job: entry → list/detail → edit/action → authoritative
   readback → parent/other-role view → Back/return. Test meaningful empty, denied,
   stale, slow/failing and signed-out states. Do not trigger real customer mail,
   notifications or hosted mutations as an audit shortcut.
6. Review the result independently of the implementation assumptions: use the
   user requirement and denied counterexamples, inspect settled screenshots and
   stored outcomes, and check adjacent entry points. A separate reviewer is useful
   when available; record whether another person/agent actually reviewed the work.
   No AI review proves that real users understand a workflow.
   Measure dropdowns and other form controls as well as buttons. Inspect actual
   multiline translated links: a clean Axe result can coexist with an overlapping
   action or an undersized native select. Measure adjacent action rectangles and
   styled links against nearby headings: inline padding can overlap another
   target while page overflow and Axe both pass. Verify actual hit areas and
   user scrolling, not only a helper’s nearest-scroll alignment under fixed tabs.
   Keep capture filenames separate for each job and validate the captured route
   before assembling review sheets. Complete these checks before broad gates.
   For database permission and maintenance checks, exercise the operation under
   the actual runtime role or an isolated role with the same grants/RLS. A
   privileged fixture owner can hide a failing cleanup or protected-file path.
   Qualify defined concurrent traffic with real queries and stored outcomes;
   distinguish repeated popular reads, distinct criteria and hosted capacity.
   Run timed admission checks without competing builds or load probes. When
   contention invalidates a timing run, retain its receipt, let competing work
   finish, then repeat the unchanged failed stage; do not raise its budget or
   repeat already-qualified stages whose inputs are unchanged.
7. Retain a source-bound route ledger and outcome ledger, counts and limitations
   separately. Screenshots, direct route reads, component mocks, real API/database
   journeys, Expo and installed Android are distinct evidence. A mixed or incomplete
   ledger is not “everything passed.” Run broad local checks once after fixes;
   remote/release gates wait for the owner’s batch-publication instruction.

Use a short local screen recording when motion can reveal a problem that stills
miss: sheets opening/closing, keyboard/scroll, loading replacement, interrupted
actions and Back/return. Record the selected job, mark action times and review
the sequence alongside settled screenshots and stored outcomes. Keep credentials
out of the recording and retain synthetic/local footage in ignored evidence;
do not record every trivial edit or treat a video as proof of persistence.

## AfricMade outcome map

| Job | Required outcome and sibling boundary |
| --- | --- |
| Browse and inquire | Map/list filters, showroom/product return and retained selections; one inquiry per intended business; owner Inbox sees the same persisted submission; retries do not duplicate. |
| Sign in and manage a showroom | Correct actor/workspace; product/story/color/media saves survive reload and reach only the intended public projection; dirty Cancel/Back retains context. |
| Verify a producer | Owner upload/retry, staff review and independent admin decision; exact document/subject; private evidence denied to visitors and unrelated owners; only public status/badges reach discovery. |
| Ask for Support | Owner’s exact case/message, assigned staff response and owner readback; private notes stay private; reassignment, closure and alert state respect fresh authority. |
| Operate the platform | Business/staff selection, contextual tasks and return filters; restricted staff denied admin and foreign-tenant operations; saved changes agree across lists/details. |
| Install and recover | Normal Play entry explains closed-beta eligibility; no invented enrollment; install dialogs and account entry restore focus/navigation; retired routes never resume transport. |

Use local synthetic map tiles and existing bounded fixtures per
[BROWSER-WORKFLOW-REVIEW.md](BROWSER-WORKFLOW-REVIEW.md). Native maps, picking,
keyboard/system Back, background/resume and OS notifications need an admitted
short emulator session when affected; Expo is not installed-native proof. Keep
the emulator off for routine route/API checks and close only sessions we started.

## Local gate environment

On macOS with Docker Desktop, the disposable acceptance root must be visible as
the same file types inside Docker. If a temporary encryption-key file appears as
a directory in the container, retain the failed receipt and retry from a private,
Docker-shared workspace temp root. Keep that path short enough for child Unix
sockets (for example, a generated `.local/qa-*` root), scoped to this command with
`TMPDIR`. Stop/remove only the runner's own stack and created temporary directory.
Do not change real database keys or weaken service health checks to get a pass.
The [launch review](LAUNCH-READINESS-REVIEW.md) records both startup failures and
the qualified retry separately from product outcomes.

A clean install probe using `--ignore-scripts` has not completed this repository's
normal installation. Apply the reviewed `postinstall` decoder adapter before
qualifying the real mobile consumer; audit/version resolution alone is insufficient.
