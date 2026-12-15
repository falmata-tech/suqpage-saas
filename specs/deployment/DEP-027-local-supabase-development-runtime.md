---
id: DEP-027
title: Local Supabase development runtime
status: in_progress
related: [DEP-042, DEP-031, FE-038, BE-024, BE-027, BE-030, BE-031, DEP-023, DEP-026, DEP-028, ADR-0013, ADR-0014, ADR-0015, DEP-050, BE-062]
owners: [development, backend, operations]
last_updated: 2026-11-30
change_level: L3
---

# DEP-027 - Local Supabase development runtime

## Verify the local preview after builds and test runs

GIVEN a preview is handed to the owner, WHEN the homepage has mounted in
Chrome, THEN leave it open through a polling interval and confirm that it
does not initiate another document load. Record Fast Refresh restarts
separately from application or provider navigation. Keep release builds out of
the checkout running the owner's preview.

GIVEN a browser tab remains open WHEN the local web server restarts and the API
is warmed THEN the browser reconnects and settles without repeated document
loads. Keep Turbopack's persistent development cache off while the installed
Next.js version is affected by the warm-cache restart loop.

## Capture fixtures on alternate local ports

GIVEN the browser acceptance runner uses a different loopback port family
WHEN its owner lifecycle and video approval captures start THEN both validate
the same disposable project, provider bindings and readiness as the test
runner. Both captures hand cleanup to that verified disposable runner.
Standalone captures keep the normal loopback development bindings and their
scoped fixture cleanup. Reject unverified browser-test bindings before writes.

GIVEN an isolated PostgreSQL test installs the full demo fixture WHEN local
Docker takes longer than three minutes to seed THEN allow up to five minutes
for setup and wait for the seed process to exit before removing its workspace.



Current persistence contract: BE-035/DEP-031 and ADR-0020 supersede every retained
SQLite fixture, fallback and copy-tool exception in this specification. Only native
PostgreSQL setup/tests/archives are executable. Earlier migration-parity evidence
below is historical; current acceptance uses PostgreSQL-only fixtures.

## S184 — private-safe browser provider startup diagnostics (ready)

PR48's first run and one controlled retry stop at disposable Supabase startup,
before the application build or browser tests. The underlying reason is unknown
because captured CLI output is deliberately suppressed. This L1 harness change
adds bounded diagnostic indicators, without changing startup, readiness, retries,
ports, cleanup or any product behavior. Master §22's privacy and independent-gate
rules remain unchanged; no product section requires a behavior update.

GIVEN captured local Supabase startup fails WHEN the acceptance runner reports
the failure THEN it still exits unsuccessfully and emits only validated exit/
system-error metadata and fixed allowlisted indicators of known startup failures.
Never echo captured text, paths, URLs, configuration, tokens, credentials or an
arbitrary error message. Unknown output produces an explicit unknown indicator;
observed indicators do not establish a root cause.

GIVEN CLI output contains secrets mixed with a known failure WHEN summarized
THEN no supplied secret or raw output reaches the returned diagnostic or process
log. GIVEN the real runner is exercised with an inert failing CLI fixture THEN
the error remains nonzero, reports only safe metadata, and cleans up its own
temporary project without invoking Docker or an external provider. Existing
six-service/HTTP readiness checks and five-minute bounds remain mandatory.

Tests: `scripts/test-acceptance-supabase-readiness.mjs` covers nullable/unknown
results, fixed indicators, malicious/secret output and the real runner's inert
failure path; `check:workflow-scripts` validates both changed public entrypoints
and their local imports before execution. Actual required browser CI must still
pass before integration; diagnostics alone do not qualify that gate.

Focused qualification passes the actual inert runner failure/cleanup, all 11
readiness cases, explicit three-script syntax/binding and workflow checks. The
first regression fails before implementation; a further retained regression
reproduces progress hiding a late error, then passes bounded head/tail sampling.
Observed indicators remain hypotheses, and the original CI failures stay failed.
Protected receipt: `.local/s184-ci-diagnostics/receipt.json`; current external CI
and delivery qualification remain separate.

S187's browser job again failed before application tests on two attempts. The
fixed summary identified image-pull/registry and database-startup indicators,
but could not distinguish a missing image, rate limit, access denial, or
transport failure. Extend only its allowlisted indicators for those causes;
if a retry shows rate limiting, add fixed registry-reference indicators so the
next result can distinguish a public ECR reference from GHCR or Docker Hub.
These are observations, not proof of which registry refused the pull. Always
keep the same bounded sampling, nonzero exit, no raw provider text, cleanup,
service/HTTP readiness, and no automatic retry. A new exact-head CI result must
pass before the Android source is integrated or built.

## S187 — alternate public registry for required browser CI (ready)

Exact-head PR #52 run `40566014452` stopped before tests with fixed
`image_pull_rate_limited` and `registry_ghcr_reference` indicators. Run
`40570983404` then proved the browser job's ephemeral GHCR login and logout
succeeded, yet the same rate-limit and GHCR-reference indicators appeared before
tests. GHCR authentication is ineffective for this failure and must be removed
along with the browser-only `packages: read` grant. Keep the workflow's default
`contents: read` permission.

The browser acceptance step alone sets
`SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io` for the pinned Supabase CLI. The
[Supabase CLI issue #5785](https://github.com/supabase/cli/issues/5785) records
the CLI's `docker.io` override and the setup action's GHCR default. Do not add
Docker credentials, change image tags, alter local or hosted provider settings,
or spread the override to other CI jobs. Keep the required browser acceptance
command and its nonzero failure behavior. This changes CI image-pull routing
only; master §22's existing gate/privacy contract still describes current
behavior and needs no edit.

```gherkin
Scenario: Required browser CI starts disposable Supabase with a public registry override
  GIVEN the workflow retains default read-only repository access
  WHEN the browser acceptance command starts disposable Supabase
  THEN that step alone selects docker.io through the supported CLI environment variable
  AND provider-backed browser acceptance remains required

Scenario: Browser CI encounters another image-pull failure
  GIVEN the public registry override is active only during browser acceptance
  WHEN the image pull or subsequent acceptance fails
  THEN the browser job fails instead of skipping or forgiving acceptance
  AND no GHCR authentication or package permission is reintroduced
```

The focused static workflow test must reject a missing or misplaced override,
GHCR authentication or package permission, a missing acceptance command, and a
skipped or forgiven acceptance failure. Local static/spec checks qualify the
source; an exact-head remote browser pass is still required before S187
integration. The previous authenticated-GHCR commit remains historical failed
evidence, not the current contract.

## S153 — finite local mail-catcher quota (implemented; runtime qualification pending)

GIVEN the permanent local development project uses only its internal Docker mail
catcher WHEN its reviewed configuration is started THEN its project email quota
is 120 per hour. Keep the one-second resend interval, six-digit codes, 3600-second
expiry, confirmation, verification/refresh/IP limits and application role checks.
GIVEN disposable browser acceptance WHEN it derives its separate configuration
THEN it accepts only that exact 120/hour source baseline and sets its own quota
to six per hour; an unexpected or duplicate source quota fails before writing
the disposable configuration. Its project, ports and mail catcher stay isolated.
Hosted Auth and the web application's four/email and eight/IP hourly limits are
outside this correction; no counters are reset and no relay is enabled.

Changing the source does not reconfigure an already running stack. A separately
coordinated restart must preserve the developer database and requalify the exact
local project, SMTP destination and generated magic-link/signup template bodies
before any real email test. Both served bodies and Content-Length must match the
complete source bytes/hash. The observed truncated template and quota failures
remain retained evidence; if truncation remains after restart, stop before
requesting another code. No Go parser result is claimed without an installed Go
tool. This task authorizes no restart, provisioning, email or hosted write.

Focused mapping: `scripts/test-local-supabase-readiness.mjs` executes the actual
disposable-config preparation with isolated filesystem ports and tests finite
quota/SMTP/security preservation plus malformed-baseline rejection. Existing
launcher and readiness tests retain local-target and service-isolation coverage.
These focused tests and specification validation pass. No stack restart or real
email-code workflow has been performed for this correction.

## Problem and outcome

S17 email-only update: local Google is disabled, including runtime generation when
credentials remain present. All Auth templates use the repository Suqpage catalog.
Local SMTP targets only the existing Docker mail catcher with Suqpage sender name
and a fictional .test sender address; no external email is sent. Browser acceptance
rewrites this SMTP host to its own isolated project so messages never cross stacks.

Suqpage needs one PostgreSQL application model in development and production
without allowing local reset, seed, Auth, Storage, or Realtime work to touch the
hosted Supabase project.

## Contracts

- The documented local workflow uses the repository Supabase CLI configuration
  and PostgreSQL 17.
- Local development and browser acceptance use different Supabase CLI project
  IDs, Docker resources, database volumes, and non-overlapping loopback port
  families. Browser acceptance starts and destroys only its own disposable
  stack; it never resets the developer stack or another repository's stack.
- Local application URLs and database hosts are loopback-only. Guarded setup
  rejects any remote destination before a destructive operation.
- Local Google sign-in preserves the approved loopback hostname that began the
  flow. The callback returns to that same hostname and port so the PKCE verifier
  and resulting Supabase session use one cookie scope. Production ignores the
  request host and always uses the configured Suqpage origin.
- Local Auth, private Storage, and captured email use local provider endpoints;
  production credentials are absent from local setup scripts. Realtime remains
  disabled until the optional visibility-scoped support adapter is implemented.
- Local Google OAuth uses a separate Google Web client with the exact local
  application origin and local Supabase callback. Its client ID and secret live
  only in the ignored root `.env`; the local runtime exposes the Google entry
  control only when both values are present. Hosted Google credentials are not
  copied into local configuration.
- Analytics, Vector buckets, Edge Runtime, Studio, and the local transaction
  pooler remain disabled because Suqpage does not depend on them in local
  development; the direct loopback PostgreSQL port is authoritative.
- SQLite is identified as compatibility and migration infrastructure, not the
  normal development application database.
- A production-mode browser server selects PostgreSQL, Supabase Auth, and
  private Supabase Storage. SQLite, local sessions, and filesystem media may
  create a one-way source fixture, but they are never the browser runtime.
- Authoritative HTTP and release smoke tests run through that isolated
  provider-backed browser runtime. The retained SQLite HTTP harness is not a
  release gate.
- GitHub's required browser job owns the provider-backed smoke. The core release
  job explicitly delegates that one stage instead of starting a duplicate
  Supabase/browser stack; local release runs it when the Supabase CLI is present.
- The standalone container gate proves image integrity and fail-closed startup
  without provider credentials. Provider-backed runtime health belongs to the
  browser job, not a SQLite container substitute.
- Application schema migration remains owned by Suqpage's reviewed PostgreSQL
  migrations; local Supabase startup never substitutes an unreviewed schema.

## Scenarios

```gherkin
Scenario: Developer starts the application
  GIVEN Docker and the local Supabase stack are healthy
  WHEN the Suqpage development server starts
  THEN it uses loopback PostgreSQL and local provider endpoints
  AND no hosted Supabase credential is required

Scenario: Developer enables local Google entry
  GIVEN a separate local Google Web client is configured in the ignored `.env`
  WHEN the local Supabase stack and Suqpage development server restart
  THEN the local provider uses `http://127.0.0.1:54321/auth/v1/callback`
  AND the login page offers Google without exposing either provider secret

Scenario: Browser starts Google sign-in on an approved alternate loopback host
  GIVEN the configured application origin is `http://127.0.0.1:3000`
  WHEN the browser starts Google sign-in through `http://localhost:3000`
  THEN the application callback uses `http://localhost:3000/auth/callback`
  AND the PKCE verifier and resulting session remain on the initiating host

Scenario: Local setup receives a hosted database URL
  GIVEN a reset or seed command intended for local development
  WHEN its destination is not an approved loopback Supabase endpoint
  THEN the command stops before changing any data
```

```gherkin
Scenario: Browser acceptance runs beside another Supabase project
  GIVEN another local Supabase project is already running
  WHEN Suqpage browser acceptance starts
  THEN it uses the Suqpage browser project ID and dedicated loopback ports
  AND cleanup stops only the disposable Suqpage browser project
```

## Test plan

| Gate | Evidence |
|---|---|
| Local configuration isolation | static local-runtime contract test |
| Loopback Auth callback scope | focused callback-origin unit and browser OAuth smoke |
| PostgreSQL schema and adapters | migrations plus PostgreSQL runtime suite |
| Local Auth and Storage | focused email/Google signup, login, callback, and upload browser smoke |
| Browser runtime parity and stack isolation | production browser acceptance against disposable Supabase plus Docker project/port assertions |
| Slow disposable browser-stack readiness | `scripts/test-acceptance-supabase-readiness.mjs`, `test:local-supabase-readiness`, then full isolated browser acceptance |
| No hosted reset | negative destination-guard test |

## Rollout and rollback

Start local Supabase, migrate and seed its disposable database, then switch the
developer environment to PostgreSQL. Keep existing SQLite files untouched for
read-only migration comparison until the explicit retirement cleanup.

## Current evidence

- The repository contains a loopback-only Supabase CLI configuration, guarded
  environment capture, PostgreSQL copy/migration commands, Auth and Storage
  migration commands, and a single `dev:local` entry point.
- Static local-runtime isolation, Auth runtime, Netlify readiness, database
  boundary, signup, and adapter gates pass. SQLite is retained only as
  compatibility and one-way migration input.
- On 2026-08-17 the healthy lean stack copied 50 tables and 3,020 rows with
  reconciled fingerprints, 120 checks, 85 foreign keys, 89 indexes, and 17
  triggers while preserving the SQLite source byte-for-byte. All 47 retained
  users were created and linked in local Auth with zero conflicts. Three
  referenced media objects were copied and read back from the private bucket.
- `/api/health`, the public route, managed password login, client workspace,
  administrator business context, showroom project history, and a private
  revision preview pass against the local provider runtime.
- `test:http` and the release HTTP stage use the disposable browser Supabase
  project rather than starting a production server on SQLite/local Auth.
- No hosted project was reset and no production credential was emitted or
  copied into the local runtime.
- On 2026-08-27 a separate local Google Web client was admitted through the
  ignored mode-`0600` `.env`. The isolated Supabase stack restarted on the
  existing 54321/54322 port family, generated a Google-enabled application
  runtime, and focused 390px Chromium proved the visible Google control routes
  to `accounts.google.com` with
  `http://127.0.0.1:54321/auth/v1/callback`. Real consent and code exchange with
  an allowlisted test user remain pending.
- On 2026-08-24 the disposable browser project again copied 50 tables and 2,738
  rows, linked all 47 retained identities, and passed production API/security
  smoke on its isolated 563xx port family. Release no longer starts an
  authoritative production smoke server on the SQLite compatibility profile.
- GitHub Actions browser job `97312645834` in run `32686559246` passed all 10
  ordered workflows against the disposable Supabase runtime. PostgreSQL and
  dependency jobs also passed; corrected core/container gate assumptions await
  the follow-up run.

## Readiness checklist

- [x] Runtime and isolation outcome are explicit
- [x] Data-destruction and hosted-project risks are addressed
- [x] Provider and schema ownership are explicit
- [x] Positive and negative scenarios are written
- [x] Evidence and rollback are planned

## Standard development command correction — 2026-09-17

`npm run dev` and `npm run dev:local` must use the same guarded launcher. Both
load the existing ignored `.local/supabase-runtime.env`, require PostgreSQL and
local Supabase Auth/Storage, and reject remote provider/database destinations.
The explicit `--hostname 127.0.0.1 --port 3102` command is supported; CLI port
overrides PORT, with 3000 retained as the default. The launched application's
canonical/public origin must use that host/port. Missing configuration reports
the configure command without logging credentials. No migrations, provider
configuration, schema resets or implicit seeding occur during server startup.

GIVEN local settings WHEN either npm command starts THEN the child receives the
PostgreSQL driver and local provider settings. GIVEN explicit CLI port and PORT
WHEN launched THEN CLI port wins. GIVEN a non-loopback host/provider, invalid port
or missing settings WHEN startup is attempted THEN fail before spawning Next.

Focused evidence: scripts/test-local-dev-launcher.mjs tests the actual launcher
with a disposable fixture Next executable; test:local-supabase-readiness retains
configuration guards. Live local HTTP checks verify the real route. This nonvisual
startup fix does not approve the pending service/starter visual release.

## Automatic readiness — 2026-09-18

GIVEN existing guarded local runtime settings WHEN npm run dev runs with Docker
Desktop stopped on macOS THEN open Docker Desktop, wait at most 120 seconds for
its daemon, and start this repository's local Supabase stack if needed. Wait at
most 180 seconds for local PostgreSQL/auth readiness before spawning Next. Healthy
services are reused. Missing CLI, unsupported stopped daemon, failed startup or
readiness timeout returns actionable sanitized error without spawning Next.
GIVEN unsafe runtime settings WHEN starting THEN reject before any service command.
Never reset/seed/migrate, stop other stacks, or write hosted configuration. Initial
installation/configure is still explicit. Supabase output is captured privately
because CLI status/start output may contain credentials. Test via injected command/
readiness ports plus the real healthy local stack; no production bypass flag.

## Evidence: verified rollout — 2026-09-21

Source `be134a247c8ea54b18b882f9e2368058f7fbc0ee` is published as Netlify `6ab0d349f099639821fa0f9a` at https://suqpage.com.
Full check, release, operations, all nine isolated provider browser scenarios,
artifact privacy and production dependency audit pass. Production schema 47,
64 updated demo pages/256 offerings, all 64 public routes, live search at
1440/390/320, email-only entry, private-route denial, health and www redirects
are independently verified. Mapped focused tests and earlier desktop/phone
reviews remain applicable; the owner approved this release.

Earlier dated pending-approval/local-only notes are superseded by this rollout.
No real external email was sent and no authenticated hosted account was used
for testing; those admission checks remain separate from local provider evidence.
Demo contact destinations are examples, not verified delivery channels.
See docs/SUQPAGE-RELEASE-2026-09-21.md for backup, rollback and limitations.

## Explicit mobile-device development exception (DEP-042)

The default web launcher remains loopback-only. The owner authorized phone testing:
`npm run dev:mobile` supplies both `--allow-lan` and `--hostname 0.0.0.0` to bind
only the local development application to the LAN. Without that flag, the same
hostname remains rejected. PostgreSQL and server-side Supabase destinations must
still be the approved loopback ports; canonical browser URLs stay loopback. This
exception never authorizes hosted data, provider configuration or production binds.
GIVEN no explicit opt-in WHEN a non-loopback bind is supplied THEN reject it.
GIVEN the mobile command WHEN launched THEN the app is reachable from the same
network while existing database/provider target assertions stay enforced.

## Local Next.js development resource origins — 2026-10-19

When the explicitly authorized mobile launcher binds Next.js to `0.0.0.0`, the
canonical browser address remains `127.0.0.1`. Next.js checks the hostname of a
development resource request separately from the full origins used to protect
Server Actions and application mutations. These two allowlists must retain their
different formats and security purposes.

```gherkin
Scenario: Loopback browser hydrates the LAN-bound local preview
  GIVEN the guarded mobile development launcher binds to 0.0.0.0:3102
  WHEN an authenticated admin opens a page editor at 127.0.0.1:3102
  THEN Next.js permits its exact loopback development resources and HMR connection
  AND the page editor hydrates so its fields become usable

Scenario: Development resource trust remains narrow
  GIVEN exact validated local and explicitly configured origins
  WHEN the Next.js development resource allowlist is built
  THEN entries contain hostnames without ports, schemes, paths, or wildcards
  AND the Server Action allowlist retains its exact host-and-port entries
  AND unconfigured hostnames are not admitted
```

The focused test derives both lists from the same validated policy and checks
that `127.0.0.1` is admitted without broadening mutation origins. Actual Chrome
must confirm editor hydration on both `127.0.0.1:3102` and `localhost:3102` after
the local development server restarts. No application schema, business record,
hosted setting, or production origin change is part of this correction. Local
Auth test sessions may be created to inspect an authenticated editor.

## Disposable browser-stack readiness — 2026-10-19

Browser acceptance uses its own project ID, database volume, and ports. On a
host where another project owns the default browser-test port family, an
explicit `SUQPAGE_BROWSER_SUPABASE_API_PORT` selects a different unprivileged
loopback family for this disposable project. All six Supabase ports move
together; invalid ports are rejected before startup. Readiness still verifies
the exact disposable project label and the selected API port. This changes
neither application timeouts nor another project's services.

On a slow development host, Supabase Storage may become healthy after the CLI's
fixed initial health deadline. The harness may start this disposable project
with `--ignore-health-check` under a separate five-minute CLI startup bound,
only if it independently waits at most five more minutes
before fixture setup, build, or Playwright and verifies all six exact
project-labelled services: database, gateway, Auth, REST, Storage, and mail
catcher. Each must be running; every service with a Docker health check must
report healthy. The loopback Auth/API and Storage status endpoints must both
return success. The separate developer project and hosted projects are outside
this operation. Status output and provider credentials remain private.
The disposable Auth configuration permits the three independent email sign-ins
required by the browser suite; this does not change the developer or hosted
email rate limits.

```gherkin
Scenario: Slow disposable Storage becomes healthy
  GIVEN browser acceptance has started its separate local Supabase project
  WHEN Storage initializes after the Supabase CLI's initial health deadline
  THEN fixture setup starts only after all six project services and both loopback endpoints are ready

Scenario: Docker makes the CLI startup slow
  GIVEN the disposable Supabase CLI startup exceeds ninety seconds on a busy host
  WHEN the start command completes within five minutes
  THEN the harness still performs the independent five-minute service and endpoint readiness check
  AND it does not treat CLI completion as provider readiness

Scenario: Disposable stack never becomes ready
  GIVEN a required service is missing, stopped, unhealthy, or belongs to another project
  OR the Auth/API or Storage status endpoint fails
  WHEN the five-minute readiness deadline expires
  THEN browser acceptance fails before fixture setup, build, or Playwright
  AND cleanup stops only its disposable project without printing provider credentials

Scenario: Another project uses the default browser-test ports
  GIVEN a different local project occupies the default browser-test port family
  WHEN the operator selects a free unprivileged loopback API port
  THEN the six disposable ports move together before Supabase starts
  AND readiness checks the selected port and the exact disposable project label
  AND malformed or privileged port overrides fail before startup
```

The focused readiness test covers delayed success, wrong/missing/unhealthy
services, endpoint failures and timeout. A complete browser acceptance run is
the separate release gate; the harness test alone does not establish that the
application workflows pass.
