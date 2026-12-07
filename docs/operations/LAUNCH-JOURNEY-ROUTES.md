# AfricMade launch route ledger

December 7, 2026; local unpublished batch BE-070. Runtime/UI digest
`5628087ed50fd4bbaee9`. See [outcomes and limits](LAUNCH-JOURNEY-AND-CAPACITY-REVIEW.md).
Route/screen reads below are not all completed jobs; real saves, rejected writes,
traffic and return journeys are separately recorded in that review.

## Web page templates

69 source entries reconciled. The main sweep has 78 role/query states; 20 further
checks cover retired/denied boundaries. Canonical report records have additional
actual queue/detail/return review. Authenticated setup is exercised separately
from the anonymous request-page redirect.

| Source | Current evidence | Roles |
| --- | --- | --- |
| `app/(public)/[handle]/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/about/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/account-deletion/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/android/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/contact-success/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/featured/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/login/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/privacy/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/request/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/showrooms/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/terms/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/tracking/[reference]/page.tsx` | Retired;HTTP410 | visitor |
| `app/(public)/tracking/page.tsx` | Retired;HTTP410 | visitor |
| `app/(public)/transport-partners/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/(public)/transport-plan/page.tsx` | Retired;HTTP410 | visitor |
| `app/blocked-businesses/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/dashboard/(business)/admin/discovery/[businessId]/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/access/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/account-health/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/account/email/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/account/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/businesses/[businessId]/access/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/businesses/[businessId]/team/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/businesses/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/clients/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/discovery/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/featured-schedule/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/page-reviews/[businessId]/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/page-reviews/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/sponsors/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/staff/[id]/manage-businesses/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/staff/[id]/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/staff/new/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/admin/staff/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/business/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/catalog/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/clients/new/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/inquiries/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/insights/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/page-editor/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/producer-verification/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/products/[id]/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/products/new/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/products/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/profile/cover/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/profile/handle/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/profile/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/profile/showroom/page.tsx` | Rendered/redirected; 1440/390/320px | client |
| `app/dashboard/reports/[id]/page.tsx` | Canonical record, nondefault filter return; desktop/phone screenshots | administrator, operations |
| `app/dashboard/reports/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/settings/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/support/[id]/assignments/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/support/[id]/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/support/[id]/plan/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/support/agents/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/support/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/dashboard/tracking/[id]/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/tracking/new/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/tracking/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/transport/history/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/transport/page.tsx` | Retired;HTTP410 | platform_admin |
| `app/dashboard/verification/page.tsx` | Rendered/redirected; 1440/390/320px | platform_admin |
| `app/discover/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/invite/[token]/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/offline/page.tsx` | Rendered/redirected; 1440/390/320px | visitor |
| `app/preview/[handle]/page.tsx` | Rendered/redirected; 1440/390/320px | client |

## Web denied boundaries

| Role | Path | Result |
| --- | --- | --- |
| visitor | `/dashboard/admin` | pass |
| visitor | `/dashboard/admin/staff` | pass |
| visitor | `/dashboard/admin/businesses` | pass |
| client | `/dashboard/admin` | pass |
| client | `/dashboard/admin/staff` | pass |
| client | `/dashboard/admin/businesses` | pass |
| team_member | `/dashboard/admin` | pass |
| team_member | `/dashboard/admin/staff` | pass |
| team_member | `/dashboard/admin/businesses` | pass |
| visitor | `/preview/not-owned-audit` | pass |
| client | `/preview/not-owned-audit` | pass |

## HTTP templates

35 templates; 76 public-read/anonymous-denial checks including mobile dispatcher
reads. These do not replace authenticated mutation/permission integration tests.
OPTIONS/CORS, private valid mutations and exact saved outcomes have separate
contract/acceptance evidence.

| Source | Checked method(s) | Observations |
| --- | --- | --- |
| `app/api/analytics/network-visit/route.ts` | POST | 1 passed |
| `app/api/analytics/visit/route.ts` | POST | 1 passed |
| `app/api/attention/route.ts` | GET, POST | 2 passed |
| `app/api/auth/email/start/route.ts` | POST | 1 passed |
| `app/api/auth/email/verify/route.ts` | POST | 1 passed |
| `app/api/auth/review/route.ts` | POST | 1 passed |
| `app/api/catalog/preferences/route.ts` | POST | 1 passed |
| `app/api/catalog/reports/route.ts` | POST | 1 passed |
| `app/api/discovery/route.ts` | GET | 1 passed |
| `app/api/health/route.ts` | GET | 1 passed |
| `app/api/inquiries/[inquiryId]/read/route.ts` | POST | 1 passed |
| `app/api/inquiries/route.ts` | POST | 1 passed |
| `app/api/mobile/v1/[...path]/route.ts` | GET, POST, PATCH, DELETE | 29 passed |
| `app/api/owner-transport/route.ts` | GET, POST | 2 passed |
| `app/api/page-drafts/[businessId]/media/[filename]/route.ts` | GET | 1 passed |
| `app/api/page-drafts/[businessId]/media/route.ts` | POST | 1 passed |
| `app/api/page-drafts/[businessId]/route.ts` | POST | 1 passed |
| `app/api/page-media/[businessId]/[filename]/route.ts` | GET | 1 passed |
| `app/api/places/route.ts` | GET | 1 passed |
| `app/api/producer-verification/evidence/[businessId]/[check]/route.ts` | GET | 1 passed |
| `app/api/producer-verification/evidence/route.ts` | POST | 1 passed |
| `app/api/public-support/attachments/[attachmentId]/route.ts` | GET | 1 passed |
| `app/api/public-support/route.ts` | GET, POST, DELETE | 3 passed |
| `app/api/public/showroom-status/route.ts` | GET | 1 passed |
| `app/api/signup/handle/route.ts` | GET | 1 passed |
| `app/api/signup/route.ts` | GET, POST | 2 passed |
| `app/api/support/[conversationId]/attachments/[attachmentId]/route.ts` | GET | 1 passed |
| `app/api/support/[conversationId]/read/route.ts` | POST | 1 passed |
| `app/api/tracking/[...path]/route.ts` | GET, POST, PUT, PATCH, DELETE | 5 passed |
| `app/api/transport-partners/route.ts` | POST | 1 passed |
| `app/api/transport-plan/route.ts` | GET, POST, PUT, PATCH, DELETE | 5 passed |
| `app/auth/callback/route.ts` | GET | 1 passed |
| `app/media/[filename]/route.ts` | GET | 1 passed |
| `app/sitemap.xml/route.ts` | GET | 1 passed |
| `app/sitemaps/[page]/route.ts` | GET | 1 passed |

## Expo screen entries

15 screen files (layouts and native-intent adapter excluded), expanded into42
visitor/owner task states at390/320px. Staff operations are web-only. Native
permissions/gestures/OS integration are not established by this browser sweep.

- `apps/mobile/app/(tabs)/about.tsx`
- `apps/mobile/app/(tabs)/account.tsx`
- `apps/mobile/app/(tabs)/featured.tsx`
- `apps/mobile/app/(tabs)/index.tsx`
- `apps/mobile/app/account-deletion.tsx`
- `apps/mobile/app/blocked-businesses.tsx`
- `apps/mobile/app/buying.tsx`
- `apps/mobile/app/inquiry.tsx`
- `apps/mobile/app/owner/[section].tsx`
- `apps/mobile/app/product.tsx`
- `apps/mobile/app/shop/[handle].tsx`
- `apps/mobile/app/tracking.tsx`
- `apps/mobile/app/tracking/[reference].tsx`
- `apps/mobile/app/transport-partners.tsx`
- `apps/mobile/app/transport-plan.tsx`

| State | Result |
| --- | --- |
| `/` | Screen/scroll reviewed |
| `/featured` | Screen/scroll reviewed |
| `/about` | Screen/scroll reviewed |
| `/account` | Screen/scroll reviewed |
| `/account-deletion` | Screen/scroll reviewed |
| `/shop/selam-weave` | Screen/scroll reviewed |
| `/product?handle=selam-weave&id=1` | Screen/scroll reviewed |
| `/inquiry?handle=selam-weave&id=1` | Screen/scroll reviewed |
| `/blocked-businesses` | Screen/scroll reviewed |
| `/buying` | Screen/scroll reviewed |
| `/tracking` | Screen/scroll reviewed |
| `/tracking/invalid` | Screen/scroll reviewed |
| `/transport-plan` | Screen/scroll reviewed |
| `/transport-partners` | Screen/scroll reviewed |
| `/owner/page` | Screen/scroll reviewed |
| `/account` | Screen/scroll reviewed |
| `/owner/showroom` | Screen/scroll reviewed |
| `/owner/cover` | Screen/scroll reviewed |
| `/owner/handle` | Screen/scroll reviewed |
| `/owner/page?view=preview` | Screen/scroll reviewed |
| `/owner/page?view=about` | Screen/scroll reviewed |
| `/owner/page?view=contacts` | Screen/scroll reviewed |
| `/owner/page?view=color` | Screen/scroll reviewed |
| `/owner/business` | Screen/scroll reviewed |
| `/owner/business?view=edit` | Screen/scroll reviewed |
| `/owner/settings` | Screen/scroll reviewed |
| `/owner/settings?view=profile` | Screen/scroll reviewed |
| `/owner/settings?view=notifications` | Screen/scroll reviewed |
| `/owner/settings?view=email` | Screen/scroll reviewed |
| `/owner/products` | Screen/scroll reviewed |
| `/owner/product?id=1` | Screen/scroll reviewed |
| `/owner/product` | Screen/scroll reviewed |
| `/owner/inquiries` | Screen/scroll reviewed |
| `/owner/support` | Screen/scroll reviewed |
| `/owner/chat?id=1` | Screen/scroll reviewed |
| `/owner/producer-verification` | Screen/scroll reviewed |
| `/owner/setup` | Screen/scroll reviewed |
| `/owner/product?id=999999` | Screen/scroll reviewed |
| `/owner/inquiries?id=110` | Screen/scroll reviewed |
| `/owner/transport` | Screen/scroll reviewed |
| `/owner/transport-history` | Screen/scroll reviewed |
| `/owner/not-a-real-section` | Screen/scroll reviewed |
