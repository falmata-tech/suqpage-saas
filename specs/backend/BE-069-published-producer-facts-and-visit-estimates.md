---
id: BE-069
title: Published producer facts and privacy-preserving visit estimates
status: in_progress
related: [BE-070, BE-017, BE-021, BE-054, BE-068, FE-081, DEP-049]
owners: [backend, privacy, operations]
last_updated: 2026-12-12
change_level: L3
---

# BE-069 — Published producer facts

## December 12 mobile-preview beacon (locally verified; publication held)

GIVEN an Expo showroom loaded from the authorized local API WHEN its anonymous
visit beacon is sent across origins THEN this one-way request does not require
reading a response or a CORS permission. Omit credentials and preserve server
origin/address validation, bounded input, deduplication and non-blocking failures.
Do not broaden allowed origins or expose analytics responses.


## Problem and scope

Published producer profiles may disclose a production-capacity summary. A license
check appears only as a verification status under BE-068. Retained license
references are omitted from public profiles. Selected fictional demos can
demonstrate separately labeled example checks. Public output contains no
credentials, documents, submitted evidence, or review history.

Product price, price quantity, availability and structured supply information
can be withheld. Existing unpublished product, optional description and legacy
catalog behavior stay compatible. An explicit discovery filter considers only
disclosed values and runs before paging. The default view includes otherwise
eligible goods whose optional fields are blank.

## Scenarios

```gherkin
Scenario: A showroom owner enables estimated visits
  GIVEN a published showroom and eligible visits from two distinct networks on the same UTC day
  WHEN the same networks reload and the owner enables the estimate in their public profile
  THEN the estimate counts each network once for that showroom and day
  AND the public page shows only the 30-day aggregate
  AND clearing the setting hides the aggregate without changing private source totals

Scenario: Visit analytics protect transport and publication boundaries
  GIVEN an unknown network or a showroom that is not public
  WHEN a browser or mobile client sends a visit
  THEN it cannot create a public network count from supplied identity data
  AND no raw address is stored or returned
```

Use server-derived daily, tenant-bound hashes for approximate network visits.
Real owners decide whether to publish their aggregate. The platform-managed
verification examples show their measured estimates by default. Mobile records
a visit when a showroom is viewed. Existing private attribution
stays intact. New network records age out under existing maintenance, and public
output never carries a network hash.

## Test plan

Scenario: Retention runs with the actual runtime privilege boundary (BE-070)
- GIVEN daily network hashes and a runtime role with SELECT, INSERT and DELETE
  but no UPDATE or broad administrative privilege
- WHEN the existing scheduled cleanup removes expired hashes
- THEN remove at most 500 expired rows per call, retain current rows, and allow
  subsequent cleanup safely without requiring UPDATE privilege for a row lock.
- Do not broaden grants or expose hashes in public output to repair cleanup.

Reproduce using a disposable local NOLOGIN role scoped to the fixture schema,
not only the privileged fixture owner. Verify expiry, batch bounds, fresh-row
preservation and continuing UPDATE denial. Hosted log readback can diagnose the
failure; correction is bundled code deployment, not a hosted permission change.

Exercise explicit filters and missing values using existing catalog fixtures.
Verify private visit deduplication, absence of raw addresses, expiry, role grants,
the published visibility setting, and both public showroom projections.

## Rollout

Rehearse the additive migrations and verify previous ledger compatibility before
publishing the web source. The earlier web build can read the existing fields.

Refresh the reviewed local and hosted example cohorts with the same profile and
order fixtures. Scope refreshes by business and product identity, preserve
publication history, and keep the Play reviewer showroom in draft. Example
checks are clearly labeled. Public visit totals use measured
visits. The paused demo simulator retains its enrollment and safety checks.

The populated-local refresh uses `scripts/reseed-example-showrooms.ts` with the
loopback runtime environment and `--local-apply`. Hosted refreshes use the exact
published roster, prepared SQL, and a production readback. The normal fresh
local setup includes the same example facts.


December12 local qualification: all82 manifest quality stages have passing
receipts, including all523 UI regression tests. The fresh production-mode
Google Chrome suite passes all33 journeys without skips or retries. Mobile
types, rendering/build/dependency/link/media checks and Android Hermes export
pass. Changed active-language states and saved outcomes were inspected. Five
current genuine Android listing frames are source-bound and visually checked;
publication and signed-build/native-coverage limits are recorded in
[Traceability](../TRACEABILITY.md). No deployment or provider publication.
