---
id: FE-080
title: Producer verification on the map and in account workspaces
status: in_progress
related: [FE-082, BE-068, DEP-049, FE-021, FE-019, FE-072, FE-081]
owners: [frontend, product, operations]
last_updated: 2026-12-07
change_level: L3
---

# FE-080 — Producer verification

## Reviewer entry recovery

GIVEN a signed-in staff member follows the review link after current eligibility
is paused or revoked, WHEN the fresh queue read rejects access, THEN render a
localized account-access explanation and Back to support inbox action without
case details. Do not treat this expected permission denial as a connectivity
failure or grant access. Unexpected backend failures keep their error boundary;
eligible reviewers retain the upload/recommend/approve workflow.

## Problem

Buyers can distinguish verified producers from producers whose verification is
still in progress on the web and mobile Market map. Verification uses its own
workflow and leaves discovery, publication and inquiry eligibility independent.

## Scenarios

```gherkin
Scenario: A buyer checks a producer on the map
  GIVEN a public producer listing
  WHEN a buyer reads an individual pin, selected showroom or cluster choice
  THEN its text distinguishes Verified producer from Verification in progress
  AND the verified pin has a visible indicator that does not rely on color
  AND demo listings continue to identify themselves as examples

Scenario: An owner submits their production evidence
  GIVEN the owner is signed in to their real business
  WHEN they open Producer verification from Account on web or mobile
  THEN they can send corroborating public links about production
  AND they have a private path for location, business license and national ID evidence
  AND they can see the current status, any requested changes and how to resubmit
  AND their draft stays available on a corrected submission or transient error

Scenario: Staff and administrators review cases
  GIVEN an active eligible staff reviewer or administrator
  WHEN they open Producer verification in the web dashboard
  THEN they can find cases by business and state and see the assigned reviewer
  AND an eligible reviewer can claim, record needed changes or recommend approval
  AND an administrator can decide each verification check through explicit actions
  AND only the decision status is exposed on the public showroom
  AND stale actions explain how to refresh the case without undoing another review
```

## Test plan

Verify localized desktop and phone web, Expo preview and the Android map. Staff
and administrators use responsive web. Check keyboard access, retained drafts,
the assigned review through approval and absence of private evidence on public routes.

## Rollout

Publish after the BE-068 migration. Older installed builds still use the same
public Market endpoint. Master brief §§10, 13, 16 and 18 are affected.
