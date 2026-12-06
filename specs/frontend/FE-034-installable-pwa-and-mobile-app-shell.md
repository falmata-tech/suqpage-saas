---
id: FE-034
title: Installable PWA and mobile application shell
status: in_progress
related: [FE-056, FE-005, FE-013, FE-021, FE-026, FE-030, FE-035, FE-036, FE-038, FE_BASE, DEP-020, DEP-023, DEP-025]
owners: [product, frontend, design]
last_updated: 2026-12-06
change_level: L2
---

# FE-034 - Installable PWA and mobile application shell

S30 corrects mobile brand visibility under FE-038. Local responsive captures,
typecheck, PWA shell contract and all required release gates pass. The approved
change is deployed and verified live; see docs/SUQPAGE-S30-RELEASE-2026-09-23.md.
Existing worker/cache policy is unchanged.

## AfricMade install entry (2026-11-21)

### Desktop and Android choices

GIVEN a browser visitor opens navigation WHEN choosing installation THEN show
Install to desktop above Get it on Google Play with matching widths, heights
and visual weight. The desktop control retains the existing installation prompt
and fallback instructions. The normal Get it on Google Play control first opens
`/android`, which explains the closed beta and recruitment goal of 100 testers.
Uninvited people can request an invitation by emailing the support mailbox with
their Google Play address; invited testers can open the existing Play opt-in URL.
Describe 100 as a recruitment goal, without an invented live count, availability
or automatic enrollment. Distribution stays closed. Keep the recognizable
Google Play triangle and two-line name inside an AfricMade-colored control.
Phone users can reach the same choices from the install entry in navigation.

GIVEN a buyer or business opens AfricMade in a browser WHEN they choose Install
to desktop at the bottom of the desktop sidebar or in phone navigation THEN the
browser's installation prompt opens if available, or a dismissible panel
explains installation from the browser. An installed standalone window hides
the install action. The Android/iOS Home Screen shortcut opens Market in the
standalone shell. Account and catalog operations keep their normal online flow.

GIVEN the service worker controls navigation WHEN a request is made online or
offline THEN it never stores HTML from Market, shop or authenticated routes.
It can reuse the generic offline document and public static assets. This
supersedes the earlier public-navigation cache contract because the shared
shell can include sign-in and account state.

## Problem and outcome

Suqpage is responsive but still presents desktop website chrome on phones and
cannot be installed as a complete Progressive Web App. Visitors and workspace
users need a coherent phone application shell, safe standalone behavior, and a
useful offline failure state without caching private or mutable business data.

## Scope

### In scope

- Standards-based manifest, complete application icon set, standalone metadata,
  service-worker registration, safe-area handling, and an offline route.
- Network-first public navigation with same-origin static-asset reuse and a
  controlled offline fallback.
- A public phone bar for Showrooms, Featured, About, and installation.
  Login or the signed-in account name lives in the header; legal links remain
  reachable through About and the public footer. Installed windows hide installation.
- Compact Suqpage mark/wordmark and language header on phones (FE-038 S30);
  desktop navigation and full public footers remain hidden.
- A role-derived authenticated phone tab bar whose **More** action opens the
  existing complete authorized workspace menu.
- Compact authenticated brand/language header; task navigation stays in the
  bottom bar.
- Removal of composed showroom footers on phones. The compact Suqpage host bar
  and business identity remain because they provide Back, hosting provenance,
  live status, and tenant identity rather than duplicate platform navigation.

### Non-goals

- Offline inquiry submission, offline authentication, background sync, push
  notifications, app-store packaging, or caching protected workspace content.
- Changing server authorization, tenant presentation,
  discovery authority, or showroom publication data.

## Contracts

- The manifest uses `/` scope and start URL, `standalone` display, Suqpage
  colors, and 192px, 512px, maskable, and Apple-compatible raster icons.
- Registration occurs only in a service-worker-capable production browser.
  Development unregisters stale Suqpage workers and caches so local debugging
  cannot silently use old application code. A build-time public operations flag
  can disable registration and remove controlled workers during rollback.
- `GET` navigation to public pages is network-first and may fall back to a
  previously visited public response or `/offline`. API requests, protected
  workspace routes, preview routes, authentication, mutations, and cross-origin
  requests are never stored in the PWA cache.
- Service-worker cache names are versioned; activation deletes only prior
  Suqpage-managed caches and claims open clients.
- At phone widths, public application pages expose a compact brand/language
  header without desktop navigation or a full footer. Focused account-entry
  forms retain their bounded public menu. The fixed bottom bar respects the device safe area, contains three content links and an optional installation button, with
  labeled icon targets of at least 44 CSS pixels, exposes active-page semantics,
  and does not cover page actions or dialogs.
- The root Market reserves height for the compact brand header and bottom bar;
  map/results remain within the available viewport.
- Authenticated phone navigation is derived only from links already admitted by
  role and business context. Up to four primary tasks appear in the bottom bar;
  **More** opens every remaining authorized destination with the existing focus
  trap, Escape behavior, and sign-out action.
- Desktop and workspace navigation expose matching installation choices.
  Tenant-designed showroom surfaces remain unchanged.

## Scenarios

```gherkin
Scenario: Visitor installs Suqpage
  GIVEN a supported production browser opens Suqpage over HTTPS
  WHEN the browser evaluates installability
  THEN a valid manifest, service worker, application name, colors, and complete icon set are available
  AND standalone launch begins at the marketplace

Scenario: Phone visitor uses the marketplace as an application
  GIVEN the public homepage is open at 320 or 390 CSS pixels
  WHEN the visitor moves among Showrooms, Featured, About, and installation
  THEN the compact Suqpage brand/language header is visible without desktop navigation or a full footer
  AND one safe-area-aware bottom navigation bar remains reachable
  AND the current destination is identified without color alone

Scenario: Authenticated actor uses the phone workspace
  GIVEN an authorized client, team member, or administrator opens a workspace at phone width
  WHEN the workspace renders
  THEN a compact Suqpage brand/language header is visible
  AND the bottom bar contains only authorized primary tasks
  AND More opens every remaining authorized destination and account action

Scenario: Public network navigation fails
  GIVEN the service worker controls the application
  WHEN a public navigation request fails
  THEN a previously visited public response or the branded offline route is shown
  AND no protected response or API payload is served from cache

Scenario: Visitor opens a hosted showroom on a phone
  GIVEN an active composed showroom
  WHEN it renders at phone width
  THEN its full footer is omitted
  AND its compact tenant identity and Suqpage Back/provenance controls remain available
```

## Quality impact

- Security and privacy: protected pages, previews, APIs, non-GET requests, and
  cross-origin responses are excluded from storage. Existing authorization
  remains authoritative.
- Accessibility: semantic navigation, icon-plus-text labels, active-page state,
  visible focus, 44px targets, drawer focus handling, and safe-area clearance.
- Performance: no PWA framework dependency; a small first-party worker and
  bounded versioned caches only.
- Failure recovery: network-first behavior avoids stale public data during
  normal operation and exposes an explicit offline state when no safe response
  exists.

## Test plan

| Criterion | Level | Test path or planned ID |
|---|---|---|
| Manifest, icons, metadata, and service-worker policy | focused/contract | `scripts/test-pwa-shell.mjs` |
| Public and workspace mobile shell semantics | focused/browser | `scripts/capture-pwa-shell.mjs`, `tests/acceptance/app.spec.ts` |
| Protected/API cache exclusion and offline fallback | focused/browser | `scripts/test-pwa-shell.mjs`, production browser probe |
| Desktop navigation remains unchanged | browser/manual | focused 1440px capture |
| Phone safe-area and overflow behavior | browser | 390px and 320px captures |

## Rollout and rollback

DEP-025 governs worker cache versioning, production headers, controlled
activation, and rollback cleanup. No database or tenant-content migration is
required.

## Evidence

Evidence:

On 2026-08-14, the approved desktop, 390px, and 320px shell evidence, complete
release, and 10/10 browser acceptance workflows passed for the exact production
release. The HTTPS production probe for deployment
`dpl_EPpUwucKvJE18WCckB7RqMq3EFVT` proved worker control after reload, offline
public navigation, bounded Suqpage caches, and exclusion of protected, API,
preview, login, request, and mutation authority. All five required remote jobs
passed in GitHub Actions run `31750355870`.

## Readiness checklist

- [x] Scope and non-goals agreed
- [x] Public/private cache boundary explicit
- [x] Mobile navigation authority explicit
- [x] Accessibility and safe-area behavior explicit
- [x] Tests, rollout, and rollback planned
- [x] Production installability and offline public-navigation evidence passed
