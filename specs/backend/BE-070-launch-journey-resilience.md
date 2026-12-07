---
id: BE-070
title: Concurrent discovery and recoverable verified account setup
status: done
related: [BE-031, BE-054, BE-069, FE-038, FE-053, FE-071, DEP-002]
owners: [backend, frontend, security]
last_updated: 2026-12-07
change_level: L2
---

# BE-070 — Launch journey resilience

## Problem and readiness

An isolated 500-showroom / 10,000-product launch probe reproduced 85 connection
wait failures in 100 simultaneous active-scope searches. Plans show primary
category selection repeated thousands of times per product query. Web setup
also rejects the sixth distinct verified producer sharing an IP, while native
uses a different quota. A lost setup response leaves a saved handle unavailable
on retry. These are integration and admission defects, not new product scope.

## Scenarios and acceptance

- GIVEN published products and their producer categories WHEN either discovery
  scope searches/filters THEN preserve exact visibility, category priority,
  reviewed demo overrides, facets, ordering, pagination and spelling behavior.
  Resolve primary categories as a set rather than a correlated sort per product.
- GIVEN different verified producers sharing an IP WHEN 25 submit setup together
  THEN allow their valid independent workspaces. Web and native share a maximum
  of three setup attempts per verified normalized email per hour and a separate
  250-attempt shared-IP safety ceiling per hour. Check the principal first so a
  blocked principal cannot exhaust shared capacity. Unauthenticated requests
  cannot bootstrap or use submitted identity/role/tenant fields as authority.
- GIVEN a setup response is lost after commit WHEN the client checks its current
  authenticated setup status THEN it can enter the already-created workspace
  without choosing a new handle or creating another business. Unlinked status
  preserves the form and original failure; an unavailable status check does not
  turn a failed save into success. Web uses a no-store authenticated GET on
  `/api/signup`; native reuses its fresh `session` read. A deliberate retry by an
  already-linked web identity returns its own dashboard destination. Staff and
  suspended accounts retain existing access boundaries.
- GIVEN duplicate identity/email/handle races WHEN concurrent writes compete
  THEN uniqueness and transaction rollback prevent partial or foreign workspaces.
- GIVEN the synthetic launch catalog WHEN the defined local traffic test runs
  THEN record correctness, failures and latency with default bounded connections;
  no pool-size or timeout increase hides slow queries. Test popular repeated and
  distinct searches separately. Coalescing, if needed, retains no settled search
  results, has a finite in-flight bound and never shares private/excluded results.

## Test plan and boundaries

Hosted read-only logs also expose recurring visit-retention DELETE failures:
SELECT FOR UPDATE requires UPDATE permission, while BE-069 intentionally grants
only SELECT/INSERT/DELETE on daily network hashes. Qualify the repair under an
equivalently limited local role; preserve that least-privilege contract.

Extend real PostgreSQL signup/discovery tests, web/native recovery component
tests and actual Chrome desktop/phone/Expo setup and search jobs. Check negative
origin/auth/forgery, quota concurrency, exact stored counts, saved-response loss
and failed-status recovery. Reconcile current routes independently from completed
jobs. Measure local traffic only; do not infer hosted compute, provider email
quota, public tiles or release certification from local timings. Keep release
held and retain agreed deferrals. No schema/provider/configuration change is
planned; rollback is a code revert. Evidence is recorded in the launch review and
TRACEABILITY.

Mapped regressions: `scripts/test-search-performance.ts` qualifies exact catalog
counts, filtering, bounded popular/distinct traffic and the unchanged four-slot
pool; `scripts/test-public-discovery-sharing.ts` executes the real public adapter
with controlled ports to reject private/cross-filter sharing.
`scripts/test-launch-resilience.ts` checks real PostgreSQL signup quotas, races,
transaction outcomes, web status recovery and in-flight bounds.
`scripts/test-mobile-owner-edit-navigation.ts` exercises actual native Setup
recovery for committed, incomplete, malformed and unavailable status.
`scripts/test-showroom-network-visits.ts` reproduces the old permission failure
and verifies retention under the restricted runtime-equivalent role.

## Rollout

Bundle locally with the existing unpublished review branch. No new hosted
configuration or migration. Revert the scoped code changes to roll back; the
ordinary rate-limit windows expire without deleting retained business data.

Evidence: [launch journey and capacity review](../../docs/operations/LAUNCH-JOURNEY-AND-CAPACITY-REVIEW.md)
records all 82 passing quality stages, 512 UI regressions, 31 full production-build
acceptance journeys, actual mixed web/native HTTP and saved-signup outcomes,
restricted-role retention, source-bound screenshots and precise hosted/native
limits. The mapped regressions above pass. Implementation is locally verified
and unpublished; no hosted configuration or schema change was made.
