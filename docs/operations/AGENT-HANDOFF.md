# AfricMade agent handoff

## Start from GitHub

Use the current `origin/main` in [falmata-tech/suqpage-saas](https://github.com/falmata-tech/suqpage-saas).
The GitHub repository retains its former name. AfricMade is the product and
[africmade.com](https://africmade.com) is the live site.

Read [AGENTS.md](../../AGENTS.md), the [product brief](../../AFRICMADE-MASTER-PROMPT.md),
and the [active checklist](../AFRICMADE-TRANSITION-CHECKLIST.md). Use the
[specification workflow](../../specs/README.md) and
[traceability](../../specs/TRACEABILITY.md) for the chosen task. Start a task
branch from current main and follow the [GitHub workflow](GITHUB-WORKFLOW.md).
Main requires core, browser, container, dependency, and PostgreSQL checks,
up-to-date branches, and linear history. Netlify publishes reviewed main
merges through its Git connection.

## Verified release baseline

On November 29, 2026, local main, GitHub main and live `/api/health` matched
`bf06cd3014b87b2d0e247fd365f778a3553a9542`. Netlify production deploy
`6b0ba367242328f4b88f09eb` was ready and the health check returned 200.
All five required jobs passed on PRs #125–#133 and the
[latest merged source](https://github.com/falmata-tech/suqpage-saas/actions/runs/46222877885).
At the audit, the [open PRs](https://github.com/falmata-tech/suqpage-saas/pulls)
were four dependency updates.

| Area | Integrated outcome and evidence |
| --- | --- |
| Discovery, showroom videos and About | Current taxonomy, cluster zoom-first behavior, compact video loading and showroom copy. The November 28 public readback matched all 66 cover URLs, 264 product video URLs and 66 stories. Actual playback was sampled separately. [PR #125](https://github.com/falmata-tech/suqpage-saas/pull/125), [PR #126](https://github.com/falmata-tech/suqpage-saas/pull/126), [S197 and S199](../AFRICMADE-TRANSITION-CHECKLIST.md) |
| Language, PWA and brand | Somali is available on web and mobile. The phone headers display complete language names. PWA, About and the retirement of former public hosts are recorded in the release PRs. [PR #126](https://github.com/falmata-tech/suqpage-saas/pull/126), [PR #127](https://github.com/falmata-tech/suqpage-saas/pull/127), [PR #128](https://github.com/falmata-tech/suqpage-saas/pull/128), [PR #129](https://github.com/falmata-tech/suqpage-saas/pull/129) |
| Buyer inquiries and filters | One inquiry list groups products by seller. The batch send delivers separate inbox requests, and the available filter choices follow the eligible listings. The release passed browser and isolated Android inquiry checks. [PR #130](https://github.com/falmata-tech/suqpage-saas/pull/130) |
| Android workflow and release | The Android QA cache keys follow native build inputs. Signed `com.africmade.app` version 4 was built from `74ce74e6` and passed independent package inspection. [PR #131](https://github.com/falmata-tech/suqpage-saas/pull/131), [PR #132](https://github.com/falmata-tech/suqpage-saas/pull/132), [S191 evidence](../../specs/TRACEABILITY.md#s191-local-signed-android-release) |

The master brief defines the current product boundary. Customer support stays
in the business workspace. Live transport chat, shipping and tracking belong
to CargoChatter. AfricMade has no CargoChatter integration.
The hosted demo simulator remains operator-paused. The November 28 readback
confirmed the six grower bindings and 24 product links were reconciled; use the
active checklist and DEP-054 for any proposed resume.

## Local development

Follow the [README startup](../../README.md#start-locally) for a fresh clone.
Node `24.18.1`, npm and the Supabase CLI are available on the handoff Mac.
The existing AfricMade setup uses Supabase API `57321`, PostgreSQL `57322`,
and the ignored `.local/supabase-runtime.env`. The local Supabase health
endpoint returned 200 at handoff. The earlier browser sign-in check sent and
verified a code through the isolated local mail fixture. Web and Expo were
stopped at handoff. For an already configured checkout, start the web/API with:

~~~sh
npm run dev -- --hostname 127.0.0.1 --port 3102
~~~

Use `npm run mobile:web` in another terminal when Expo browser work is needed.
For an existing installation, use the [PostgreSQL runbook](../POSTGRES-ONLY-RUNBOOK.md)
before setup, migrations or resets. In the managed shell, if Supabase CLI
reports `EPERM` writing its home-directory telemetry file, prefix the affected
command with `env SUPABASE_TELEMETRY_DISABLED=1`. This resolved the version
probe for the installed CLI.

## Retained work and artifacts

- Both tracked checkouts on the handoff Mac were clean. The detached Android
  worktree at `74ce74e6` retains generated development files for local builds.
  Start regular work from current `main`.
- The November 24 pre-alignment stash `6063ccfb` and the older local branches
  `archive/pre-cleanup-main-9a7ad1e6` and
  `codex/demo-account-aliases-20260923` are retained on that Mac. They are
  historical, outside the release baseline, and unavailable from a fresh clone.
  The old market cluster commits are reachable through
  `origin/fix/africmade-storefront-release`. The integrated behavior is in
  PR #126. The older S197 fixture branch also remains on GitHub for comparison.
- The signed v4 APK and AAB are on the build Mac in
  `.local/africmade-v4-74ce74e6/`. Their SHA-256 digests and checks are tracked in
  [S191 evidence](../../specs/TRACEABILITY.md#s191-local-signed-android-release).
  Transfer the artifacts through the owner's private file channel if needed on
  another machine. Signing keys, provider credentials, local runtime settings,
  and protected data and recovery files stay outside Git.
- The November 14 QA experiments, initial video inventory and portrait patch
  are historical. Use the
  [archived snapshot](https://github.com/falmata-tech/suqpage-saas/blob/bf06cd3014b87b2d0e247fd365f778a3553a9542/docs/operations/AGENT-HANDOFF.md)
  for that evidence. The active S197 section supersedes its unfinished video plan.

## Open release work

The Android build passed static checks. The owner deferred installed-device
testing of the signed files. Physical Android, 16 KB runtime, push delivery,
native screenshots, and Google Play declarations
and testing remain open. The [Play readiness guide](../play-store/READINESS.md)
tracks those dependencies. The support mailbox change is deferred. The current
AfricMade sender branding and callback cutover are recorded in the active
checklist.
