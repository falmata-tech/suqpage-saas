# Local workflow audit route ledger

Snapshot of the unpublished owner-entry/integration-audit batch. Runtime/UI source
`965b0ccfb87ffb5260ca`; starting commit `183b7b69`. This records route coverage,
not completion of every operation or every role/state combination. See
[the outcome report](WORKFLOW-AUDIT.md) and [verification method](WORKFLOW-VERIFICATION.md).

## Web pages

All 68 `app/**/page.tsx` entries reconciled. The sweep made 98 role/query reads.
The request redirect and streamed private-preview denial were checked again
against settled UI, noindex and absence of private content. Original failures
remain in the ignored local receipts. Auth uses local managed identities; map
tiles are synthetic. Desktop/320px screenshots accompany active routes.

| Source entry | Exercised role | Result |
| --- | --- | --- |
| `app/(public)/[handle]/page.tsx` | visitor | expected active/retired state |
| `app/(public)/about/page.tsx` | visitor | expected active/retired state |
| `app/(public)/account-deletion/page.tsx` | visitor | expected active/retired state |
| `app/(public)/android/page.tsx` | visitor | expected active/retired state |
| `app/(public)/contact-success/page.tsx` | visitor | expected active/retired state |
| `app/(public)/featured/page.tsx` | visitor | expected active/retired state |
| `app/(public)/login/page.tsx` | visitor | expected active/retired state |
| `app/(public)/page.tsx` | visitor | expected active/retired state |
| `app/(public)/privacy/page.tsx` | visitor | expected active/retired state |
| `app/(public)/request/page.tsx` | visitor | settled sign-in redirect |
| `app/(public)/showrooms/page.tsx` | visitor | expected active/retired state |
| `app/(public)/terms/page.tsx` | visitor | expected active/retired state |
| `app/(public)/tracking/[reference]/page.tsx` | visitor | expected active/retired state |
| `app/(public)/tracking/page.tsx` | visitor | expected active/retired state |
| `app/(public)/transport-partners/page.tsx` | visitor | expected active/retired state |
| `app/(public)/transport-plan/page.tsx` | visitor | expected active/retired state |
| `app/blocked-businesses/page.tsx` | visitor | expected active/retired state |
| `app/dashboard/(business)/admin/discovery/[businessId]/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/access/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/account-health/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/account/email/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/account/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/businesses/[businessId]/access/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/businesses/[businessId]/team/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/businesses/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/clients/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/discovery/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/featured-schedule/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/page-reviews/[businessId]/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/page-reviews/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/sponsors/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/staff/[id]/manage-businesses/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/staff/[id]/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/staff/new/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/admin/staff/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/business/page.tsx` | client | expected active/retired state |
| `app/dashboard/catalog/page.tsx` | client | expected active/retired state |
| `app/dashboard/clients/new/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/inquiries/page.tsx` | client | expected active/retired state |
| `app/dashboard/insights/page.tsx` | client | expected active/retired state |
| `app/dashboard/page-editor/page.tsx` | client | expected active/retired state |
| `app/dashboard/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/producer-verification/page.tsx` | client | expected active/retired state |
| `app/dashboard/products/[id]/page.tsx` | client | expected active/retired state |
| `app/dashboard/products/new/page.tsx` | client | expected active/retired state |
| `app/dashboard/products/page.tsx` | client | expected active/retired state |
| `app/dashboard/profile/cover/page.tsx` | client | expected active/retired state |
| `app/dashboard/profile/handle/page.tsx` | client | expected active/retired state |
| `app/dashboard/profile/page.tsx` | client | expected active/retired state |
| `app/dashboard/profile/showroom/page.tsx` | client | expected active/retired state |
| `app/dashboard/reports/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/settings/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/support/[id]/assignments/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/support/[id]/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/support/[id]/plan/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/support/agents/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/support/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/tracking/[id]/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/tracking/new/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/tracking/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/transport/history/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/transport/page.tsx` | platform_admin | expected active/retired state |
| `app/dashboard/verification/page.tsx` | platform_admin | expected active/retired state |
| `app/discover/page.tsx` | visitor | expected active/retired state |
| `app/invite/[token]/page.tsx` | visitor | expected active/retired state |
| `app/offline/page.tsx` | visitor | expected active/retired state |
| `app/preview/[handle]/page.tsx` | client | expected active/retired state |

## HTTP entries

All 35 `app/**/route.ts` templates reconciled; 75 bounded requests cover exported
methods and expanded mobile read dispatch paths. Public reads and anonymous
private denials/invalid mutations are distinct from authenticated saved jobs.
This is not an exhaustive enumeration of every mobile dispatcher mutation.

| Source entry | Methods exercised | Result |
| --- | --- | --- |
| `app/api/analytics/network-visit/route.ts` | POST | expected response |
| `app/api/analytics/visit/route.ts` | POST | expected response |
| `app/api/attention/route.ts` | GET, POST | expected response |
| `app/api/auth/email/start/route.ts` | POST | expected response |
| `app/api/auth/email/verify/route.ts` | POST | expected response |
| `app/api/auth/review/route.ts` | POST | expected response |
| `app/api/catalog/preferences/route.ts` | POST | expected response |
| `app/api/catalog/reports/route.ts` | POST | expected response |
| `app/api/discovery/route.ts` | GET | expected response |
| `app/api/health/route.ts` | GET | expected response |
| `app/api/inquiries/[inquiryId]/read/route.ts` | POST | expected response |
| `app/api/inquiries/route.ts` | POST | expected response |
| `app/api/mobile/v1/[...path]/route.ts` | DELETE, GET, PATCH, POST | expected response |
| `app/api/owner-transport/route.ts` | GET, POST | expected response |
| `app/api/page-drafts/[businessId]/media/[filename]/route.ts` | GET | expected response |
| `app/api/page-drafts/[businessId]/media/route.ts` | POST | expected response |
| `app/api/page-drafts/[businessId]/route.ts` | POST | expected response |
| `app/api/page-media/[businessId]/[filename]/route.ts` | GET | expected response |
| `app/api/places/route.ts` | GET | expected response |
| `app/api/producer-verification/evidence/[businessId]/[check]/route.ts` | GET | expected response |
| `app/api/producer-verification/evidence/route.ts` | POST | expected response |
| `app/api/public-support/attachments/[attachmentId]/route.ts` | GET | expected response |
| `app/api/public-support/route.ts` | DELETE, GET, POST | expected response |
| `app/api/public/showroom-status/route.ts` | GET | expected response |
| `app/api/signup/handle/route.ts` | GET | expected response |
| `app/api/signup/route.ts` | POST | expected response |
| `app/api/support/[conversationId]/attachments/[attachmentId]/route.ts` | GET | expected response |
| `app/api/support/[conversationId]/read/route.ts` | POST | expected response |
| `app/api/tracking/[...path]/route.ts` | DELETE, GET, PATCH, POST, PUT | expected response |
| `app/api/transport-partners/route.ts` | POST | expected response |
| `app/api/transport-plan/route.ts` | DELETE, GET, PATCH, POST, PUT | expected response |
| `app/auth/callback/route.ts` | GET | expected response |
| `app/media/[filename]/route.ts` | GET | expected response |
| `app/sitemap.xml/route.ts` | GET | expected response |
| `app/sitemaps/[page]/route.ts` | GET | expected response |

## Expo screens

15 screen route files (excluding the two layout files and native-intent hook)
expand to 40 visitor/owner task variants in real Chrome at 390px. The native
intent hook and Android platform behavior are outside this browser sweep.
Owner API calls use the allowed localhost:8082 preview origin. Expo web Auth is
intentionally memory-only: owner transitions stay inside the running app.
Staff/admin operations are web workspaces, not invented native screens.

| Screen source | Exercised state |
| --- | --- |
| `apps/mobile/app/(tabs)/about.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/(tabs)/account.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/(tabs)/featured.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/(tabs)/index.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/account-deletion.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/blocked-businesses.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/buying.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/inquiry.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/owner/[section].tsx` | 25 signed-in owner task/query variants plus signed-out denial |
| `apps/mobile/app/product.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/shop/[handle].tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/tracking/[reference].tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/tracking.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/transport-partners.tsx` | public or signed-out entry; retired routes redirect/deny |
| `apps/mobile/app/transport-plan.tsx` | public or signed-out entry; retired routes redirect/deny |
