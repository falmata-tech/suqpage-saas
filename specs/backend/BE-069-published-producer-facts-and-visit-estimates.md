---
id: BE-069
title: Published producer facts and privacy-preserving visit estimates
status: in_progress
related: [BE-017, BE-021, BE-054, BE-068, FE-081, DEP-049]
owners: [backend, privacy, operations]
last_updated: 2026-12-02
change_level: L3
---

# BE-069 — Published producer facts

## Problem and scope

Published producer profiles may disclose a production-capacity summary and a
plain-text public license reference. License information is merchant-provided.
It grants no verification. Selected fictional demos can demonstrate a separately
labeled example badge while real verification remains under BE-068. Neither
public status exposes credentials, submitted evidence or review history.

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

Exercise explicit filters and missing values using existing catalog fixtures.
Verify private visit deduplication, absence of raw addresses, expiry, role grants,
the published visibility setting, and both public showroom projections.

## Rollout

Rehearse the additive migrations and verify previous ledger compatibility before
publishing the web source. The earlier web build can read the existing fields.

Refresh the reviewed local and hosted example cohorts with the same profile and
order fixtures. Scope refreshes by business and product identity, preserve
publication history, and keep the Play reviewer showroom in draft. Example
license references are explicitly labeled. Public visit totals use measured
visits. The paused demo simulator retains its enrollment and safety checks.

The populated-local refresh uses `scripts/reseed-example-showrooms.ts` with the
loopback runtime environment and `--local-apply`. Hosted refreshes use the exact
published roster, prepared SQL, and a production readback. The normal fresh
local setup includes the same example facts.
