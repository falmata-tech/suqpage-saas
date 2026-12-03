---
id: BE-068
title: Audited tenant-scoped producer verification
status: in_progress
related: [FE-080, DEP-049, BE-060, BE-054, BE-069]
owners: [backend, security, operations]
last_updated: 2026-12-02
change_level: L3
---

# BE-068 — Producer verification

## Problem

Use one current case per real business with an append-only review history.
Persist the owner submission, evidence links, current assignee, decision and
the business name at submission. A changed business name requires a new review.
An independent public projection exposes separately reviewed business location,
business license, and owner identity checks. Existing producer approvals remain
historical decisions about production evidence. Current businesses without a
case are eligible to submit.

Owners can submit or resubmit evidence after requested changes, revocation or
a material name change. Staff with current Support eligibility can claim and
review their assigned case. Operations managers and administrators can manage
the queue. Only platform administrators can approve or revoke, with a recorded
reason. A final approval requires an existing submission. Every read and
mutation rechecks current server-side authority. A stale version or double
claim wins at most once. Offboarded or ineligible reviewers cannot retain
authority, and their cases can be assigned again.

## Scenarios

```gherkin
Scenario: Verification stays scoped and auditable
  GIVEN owners of two distinct businesses and a submitted producer case
  WHEN another owner or unauthorized staff requests its evidence or a decision
  THEN the request is denied and the case and history remain unchanged
  AND accepted changes save the current case and audit event together

Scenario: A current approval controls the public status
  GIVEN a public non-demo business with approved evidence for its saved name
  WHEN an administrator revokes it or the business name changes
  THEN the next public read no longer reports that business as verified
  AND existing public Market eligibility is preserved
```

## Test plan

Production evidence is bounded plain text and up to two public HTTPS references.
The separate verification checks use private evidence available to the owner and
authorized case reviewers. The server never fetches public references. Public
contracts contain no document references, staff, evidence, audit or identity
identifiers. Add database authority, concurrency, privacy and public map tests
using disposable fixtures.

## Rollout

Migrate under DEP-049 before publication. Retain private records during rollback.
