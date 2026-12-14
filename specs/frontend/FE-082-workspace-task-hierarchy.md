---
id: FE-082
title: Clear workspace sections and focused record tasks
status: done
related: [FE_BASE, FE-026, FE-047, FE-053, FE-056, FE-063, FE-080]
owners: [product, frontend, design]
last_updated: 2026-12-12
change_level: L2
---

# FE-082 — Clear workspace sections and focused record tasks

## December 12 clarity follow-up (locally verified; publication held)

Use Your showroom consistently for the public business presence. Its task
sections name Story and media, Appearance, and Contact and sharing; its public
address is a Showroom link. Account groups showroom work separately from
business facts and private account/support work. Preserve current destinations
and role boundaries. Private account details provide an owner-only route to public contact management; staff account screens do not imply that staff own a showroom. Focused address, private account-details and cover-photo tasks present one Save/Cancel group,
pending protection and the existing dirty-exit confirmation. Cover selection becomes available only after hydration installs its draft guard. Its preview reserves a bounded cover frame while the image loads, keeping the picker and actions in place. These labels and
interactions require web/Expo sibling checks. Cover retries reuse an uploaded file after a draft-save failure; no duplicate upload or navigation loses that recovery state. Saved-outcome and sibling checks establish this contract. Master §§13,18,19
describe the current behavior. Local qualification is recorded below; publication
remains held.


### Additional observed phone and status gaps

GIVEN the verification queue WHEN filtering THEN one labelled status selection
and search form replace the wrapping wall of status buttons. Applying preserves
the query and resets pagination; record/queue returns retain the selected filter.
GIVEN a focused showroom story/contact/video/color editor WHEN editing on web THEN Save and Cancel share one group after the task, with its guarded return above the heading, matching the native task structure. In preview/color mode, that group stays beside the preview controls before the long business preview on web and native. Users must not scroll through their entire showroom to save a color or leave the preview. Preview and publication retain their existing authority and draft behavior.
GIVEN contextual business settings WHEN using a narrow screen THEN short section
names wrap at words and a focused link form does not create a second padded card.
GIVEN a private business with an approved location WHEN an admin reviews its row
THEN discovery setup is Ready and showroom status is Private; no badge calls it
publicly visible. Active, excluded and incomplete cases remain distinct, with no
change to publication or discovery rules. Staff access actions use concrete
Enable/Disable labels rather than restoration/offboarding jargon. Recovery and
account deletion use the current showroom-link vocabulary. The offline recovery
card uses the shared brand at a fitting size, readable type and a clear retry.


## Problem and outcome

The owner finds controls scattered across screens with no clear hierarchy. A
working control, correct spacing or passing accessibility check does not prove
that the overall workspace is understandable. Current reports repeat every
moderation form on every list record. Product editors mix identity, prices,
capacity, media and publication into one long undifferentiated task.

The outcome is a recognizable hierarchy: workspace → list → record → focused
task. Navigation is presented as named rows/sections; primary mutation controls
belong to the current task. Reuse effective existing public showroom and chat
structures rather than add navigation indiscriminately.

## Scope and contracts

1. Group owner Account and Your page navigation consistently on web/Expo. Keep
   existing destinations, role authority and business identity. Replace competing
   task tiles with quiet grouped navigation rows; do not hide essential destinations.
2. Listing reports is a compact read-only queue with one explicit review entry
   per record. Its focused record view owns assessment, assignment, resolution
   and administrator handoff. Retain canonical deep links and bounded list return
   criteria across mutations, related product/business tasks and browser Back; legacy report links still work. Keep the reviewed record version stable while preparing a decision; the queue may refresh, and stale commands retain the existing conflict rejection.
3. Web/native product editing separates Product details, Pricing and orders,
   Photos and videos, and Availability and visibility. Existing products open a
   concise section overview; new products start with required product details.
   A section opens a focused child view and returns to that same in-memory editor.
   Keep one Save/Cancel control group and one command/payload/version/retry key.
4. All product fields and pending files/options survive section changes. Web
   hidden sections remain part of the single form; native fields retain their
   state. Required-field validation exposes/focuses the relevant section. Save,
   failure/retry, Cancel/Keep/Discard, Back and external navigation retain their
   current data-integrity contracts. Native system Back returns from a section
   before leaving the editor; the existing exit guard protects leaving it.
5. Admin overview groups operational work and administration, removes duplicate
   shortcuts and keeps contextual records ahead of optional creation actions.
   Verification and staff screens are inspected against the same task hierarchy;
   retain existing effective focused tasks and current role/privacy boundaries.

No schema, endpoint mutation authority, provider, dependency or example facts
change. Merchant values stay literal. Navigation is never an authorization check.
Master §§13 and19 are affected. FE-082 supersedes older instructions to retain a
flat layout where they conflict with the owner's new hierarchy request.

## Scenarios

- GIVEN a reports queue WHEN browsing THEN no claim/assign/resolve form is on the
  list; opening a report shows only that record and clear grouped actions.
- GIVEN filtered queue criteria WHEN opening/mutating/returning from a report
  THEN return criteria stay bounded and an unrelated destination is rejected.
- GIVEN an edited product WHEN moving among sections and returning THEN all
  entered values, media and option order remain; no save occurs from navigation.
- GIVEN invalid required data in another section WHEN saving THEN that section
  opens and explains the invalid field; no malformed command is accepted.
- GIVEN dirty product state WHEN leaving the editor THEN Keep preserves it and
  Discard leaves the saved record unchanged; a successful Save survives reload.
- GIVEN owner/staff/admin or a denied actor WHEN using nested tasks THEN existing
  tenant, fresh-role and command checks remain authoritative on web/mobile.

## Quality, tests and observability

Use real Chrome desktop1440/phone390/320 and Expo8082 journeys, active en/am/om/so
labels, keyboard focus, clear heading/parent semantics and reachable controls.
Inspect action density and grouping as well as Axe. Use native Android for changed
section/keyboard/system-Back behavior in one bounded session; close only that
session. Record when qualified language/independent-user review is unavailable.

Extend actual product editor/navigation tests and report action tests, add focused
hierarchy/validation/draft retention coverage, and verify real local Save and
moderation outcomes with disposable fixtures. Reconcile all affected test drivers
with the new task flow instead of retaining assumptions that every field is on
one screen. Keep raw receipts private; no sensitive data in summaries/logs.

## Test plan

| Criterion | Evidence |
| --- | --- |
| Product sections, drafts, validation and guarded exits | Extend `scripts/test-product-editor-workflow.ts` and `scripts/test-mobile-owner-edit-navigation.ts`; actual Chrome/Expo and Android replay |
| Quiet queue, exact record, bounded return and authority | Focused actual report page/action tests and real local report command/readback |
| Grouped owner/admin destinations | Actual rendered hub/navigation tests and real role navigation/Back |
| Language fit and visual hierarchy | Desktop/390/320 Chrome plus Expo, settled screenshots and action/heading inventory |

## Rollout and rollback

Part of the existing unpublished review batch. No push, deployment or Play upload
until explicit batch publication. No data migration; revert UI/navigation changes
and their tests together. Existing report/owner links keep compatibility.

## Readiness

- [x] Current screenshots and source reproduce structural problems.
- [x] Hierarchy, affected roles, sibling surfaces and unchanged authority known.
- [x] Positive/failure/draft/validation scenarios and real readback defined.
- [x] Responsive/localization/native checks and publication hold defined.

## Evidence

Evidence: the [workspace hierarchy review](../../docs/operations/WORKSPACE-HIERARCHY-REVIEW.md)
records the frozen source, inspected Chrome/Expo/Android states, saved local
outcomes, clean fixture removal, classified initial failures and terminal gates:
all 80 quality stages, 511 UI tests without skips, 31 acceptance journeys and the
mobile contract/API/render/type/build-safety/export checks. The retained batch
remains local and unpublished; signed-release and independent-user qualification
are not implied by these results.

## Sponsor and Featured row fit

GIVEN a sponsor or scheduled business row with a separate edit/workspace action
WHEN displayed on a narrow phone THEN the complete business name wraps within
its own area and the action occupies a separate row; neither overlaps the other.
Desktop uses two columns for these two-part records, without an unused third
column. Existing three-part business workspace rows retain their structure.


December12 local qualification: all82 manifest quality stages have passing
receipts, including all523 UI regression tests. The fresh production-mode
Google Chrome suite passes all33 journeys without skips or retries. Mobile
types, rendering/build/dependency/link/media checks and Android Hermes export
pass. Changed active-language states and saved outcomes were inspected. Five
current genuine Android listing frames are source-bound and visually checked;
publication and signed-build/native-coverage limits are recorded in
[Traceability](../TRACEABILITY.md). No deployment or provider publication.
