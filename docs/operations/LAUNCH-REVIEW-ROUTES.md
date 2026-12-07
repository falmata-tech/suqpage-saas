# Fresh launch review route ledger

Read with [the launch review](LAUNCH-READINESS-REVIEW.md). These are route and
state observations, not a claim that every possible action or data combination
was exercised. Private screenshots, API receipts and initial rejected attempts
are retained under `.local/launch-deep-audit/`.

## Web

68 source page templates expanded into 78 active role/query states and 20
retired/access-boundary entries. Active states were captured at 1440/390/320px;
phone end scans were separately corrected/replayed. All active main regions
reported zero Axe WCAG A/AA findings; dialog checks are separate.

| Role | Path | Observed result |
| --- | --- | --- |
| visitor | `/@selam-weave` | Reviewed |
| visitor | `/about` | Reviewed |
| visitor | `/account-deletion` | Reviewed |
| visitor | `/android` | Reviewed |
| visitor | `/contact-success` | Reviewed |
| visitor | `/featured` | Reviewed |
| visitor | `/login` | Reviewed |
| visitor | `/` | Reviewed |
| visitor | `/privacy` | Reviewed |
| visitor | `/request` | Reviewed → /login |
| visitor | `/showrooms` | Reviewed |
| visitor | `/terms` | Reviewed |
| visitor | `/transport-partners` | Reviewed → /about |
| visitor | `/blocked-businesses` | Reviewed → / |
| platform_admin | `/dashboard/admin/discovery/1` | Reviewed |
| platform_admin | `/dashboard/access` | Reviewed → /dashboard/admin |
| platform_admin | `/dashboard/account/email` | Reviewed → /dashboard/account |
| platform_admin | `/dashboard/account` | Reviewed |
| platform_admin | `/dashboard/account-health` | Reviewed → /dashboard |
| platform_admin | `/dashboard/admin/businesses/1/access` | Reviewed → /dashboard/access |
| platform_admin | `/dashboard/admin/businesses/1/team` | Reviewed → /dashboard/admin/staff |
| platform_admin | `/dashboard/admin/businesses` | Reviewed |
| platform_admin | `/dashboard/admin/clients` | Reviewed → /dashboard/admin/businesses |
| platform_admin | `/dashboard/admin/discovery` | Reviewed → /dashboard/admin/businesses |
| platform_admin | `/dashboard/admin/featured-schedule` | Reviewed |
| platform_admin | `/dashboard/admin/page-reviews/1` | Reviewed → /dashboard/admin/businesses |
| platform_admin | `/dashboard/admin/page-reviews` | Reviewed → /dashboard/admin/businesses |
| platform_admin | `/dashboard/admin` | Reviewed |
| platform_admin | `/dashboard/admin/sponsors` | Reviewed |
| platform_admin | `/dashboard/admin/staff/72/manage-businesses` | Reviewed |
| platform_admin | `/dashboard/admin/staff/72` | Reviewed |
| platform_admin | `/dashboard/admin/staff/new` | Reviewed |
| platform_admin | `/dashboard/admin/staff` | Reviewed |
| client | `/dashboard/business` | Reviewed |
| client | `/dashboard/catalog` | Reviewed |
| platform_admin | `/dashboard/clients/new` | Reviewed |
| client | `/dashboard/inquiries` | Reviewed |
| client | `/dashboard/insights` | Reviewed → /dashboard/profile |
| client | `/dashboard/page-editor` | Reviewed |
| platform_admin | `/dashboard` | Reviewed |
| client | `/dashboard/producer-verification` | Reviewed |
| client | `/dashboard/products/1` | Reviewed |
| client | `/dashboard/products/new` | Reviewed |
| client | `/dashboard/products` | Reviewed |
| client | `/dashboard/profile/cover` | Reviewed |
| client | `/dashboard/profile/handle` | Reviewed |
| client | `/dashboard/profile` | Reviewed |
| client | `/dashboard/profile/showroom` | Reviewed |
| platform_admin | `/dashboard/reports` | Reviewed |
| platform_admin | `/dashboard/settings` | Reviewed → /dashboard/admin |
| platform_admin | `/dashboard/support/1/assignments` | Reviewed |
| platform_admin | `/dashboard/support/1` | Reviewed |
| platform_admin | `/dashboard/support/agents` | Reviewed |
| platform_admin | `/dashboard/support` | Reviewed |
| platform_admin | `/dashboard/verification` | Reviewed |
| visitor | `/discover` | Reviewed → / |
| visitor | `/invite/invalid-invitation` | Reviewed |
| visitor | `/offline` | Reviewed |
| client | `/preview/selam-weave` | Reviewed |
| client | `/dashboard/account?edit=details` | Reviewed |
| client | `/dashboard/profile/showroom` | Reviewed |
| client | `/dashboard/page-editor?view=edit&task=about` | Reviewed |
| client | `/dashboard/page-editor?view=edit&task=color` | Reviewed |
| client | `/dashboard/profile/handle?returnTo=showroom` | Reviewed |
| client | `/dashboard/business?edit=details` | Reviewed |
| client | `/dashboard/products?q=nonmatching-audit` | Reviewed |
| platform_admin | `/dashboard/admin/businesses?q=Selam&page=1` | Reviewed |
| platform_admin | `/dashboard/settings?business=1` | Reviewed |
| platform_admin | `/dashboard/access?business=1` | Reviewed |
| platform_admin | `/dashboard/catalog?business=1` | Reviewed |
| platform_admin | `/dashboard/inquiries?business=1` | Reviewed |
| platform_admin | `/dashboard/admin/sponsors?business=1` | Reviewed |
| team_member | `/dashboard` | Reviewed |
| team_member | `/dashboard/account` | Reviewed |
| team_member | `/dashboard/support` | Reviewed |
| operations_manager | `/dashboard` | Reviewed → /dashboard/support |
| operations_manager | `/dashboard/reports` | Reviewed |
| operations_manager | `/dashboard/verification` | Reviewed |
| visitor | `/tracking/invalid-reference` | 410 retired |
| visitor | `/tracking` | 410 retired |
| visitor | `/transport-plan` | 410 retired |
| platform_admin | `/dashboard/support/1/plan` | 410 retired |
| platform_admin | `/dashboard/tracking/1` | 410 retired |
| platform_admin | `/dashboard/tracking/new` | 410 retired |
| platform_admin | `/dashboard/tracking` | 410 retired |
| platform_admin | `/dashboard/transport/history` | 410 retired |
| platform_admin | `/dashboard/transport` | 410 retired |
| visitor | `/dashboard/admin` | Settled denial; private content absent |
| visitor | `/dashboard/admin/staff` | Settled denial; private content absent |
| visitor | `/dashboard/admin/businesses` | Settled denial; private content absent |
| client | `/dashboard/admin` | Settled denial; private content absent |
| client | `/dashboard/admin/staff` | Settled denial; private content absent |
| client | `/dashboard/admin/businesses` | Settled denial; private content absent |
| team_member | `/dashboard/admin` | Settled denial; private content absent |
| team_member | `/dashboard/admin/staff` | Settled denial; private content absent |
| team_member | `/dashboard/admin/businesses` | Settled denial; private content absent |
| visitor | `/preview/not-owned-audit` | Settled denial; private content absent |
| client | `/preview/not-owned-audit` | Settled denial; private content absent |

## Mobile

15 Expo screen files expanded into 42 settled screen/task states at390/320px,
including retired redirects and unknown owner/product recovery. Screens use real
local Auth/API data. No Axe findings remained in this settled sweep. Native
Android is qualified only for the scenarios listed in the main report.

| Path/task | Observed result |
| --- | --- |
| `/` | Settled screen/scroll reviewed |
| `/featured` | Settled screen/scroll reviewed |
| `/about` | Settled screen/scroll reviewed |
| `/account` | Settled screen/scroll reviewed |
| `/account-deletion` | Settled screen/scroll reviewed |
| `/shop/selam-weave` | Settled screen/scroll reviewed |
| `/product?handle=selam-weave&id=1` | Settled screen/scroll reviewed |
| `/inquiry?handle=selam-weave&id=1` | Settled screen/scroll reviewed |
| `/blocked-businesses` | Settled screen/scroll reviewed |
| `/buying` | Settled screen/scroll reviewed |
| `/tracking` | Settled screen/scroll reviewed |
| `/tracking/invalid` | Settled screen/scroll reviewed |
| `/transport-plan` | Settled screen/scroll reviewed |
| `/transport-partners` | Settled screen/scroll reviewed |
| `/owner/page` | Settled screen/scroll reviewed |
| `/account` | Settled screen/scroll reviewed |
| `/owner/showroom` | Settled screen/scroll reviewed |
| `/owner/cover` | Settled screen/scroll reviewed |
| `/owner/handle` | Settled screen/scroll reviewed |
| `/owner/page?view=preview` | Settled screen/scroll reviewed |
| `/owner/page?view=about` | Settled screen/scroll reviewed |
| `/owner/page?view=contacts` | Settled screen/scroll reviewed |
| `/owner/page?view=color` | Settled screen/scroll reviewed |
| `/owner/business` | Settled screen/scroll reviewed |
| `/owner/business?view=edit` | Settled screen/scroll reviewed |
| `/owner/settings` | Settled screen/scroll reviewed |
| `/owner/settings?view=profile` | Settled screen/scroll reviewed |
| `/owner/settings?view=notifications` | Settled screen/scroll reviewed |
| `/owner/settings?view=email` | Settled screen/scroll reviewed |
| `/owner/products` | Settled screen/scroll reviewed |
| `/owner/product?id=1` | Settled screen/scroll reviewed |
| `/owner/product` | Settled screen/scroll reviewed |
| `/owner/inquiries` | Settled screen/scroll reviewed |
| `/owner/support` | Settled screen/scroll reviewed |
| `/owner/chat?id=1` | Settled screen/scroll reviewed |
| `/owner/producer-verification` | Settled screen/scroll reviewed |
| `/owner/setup` | Settled screen/scroll reviewed |
| `/owner/product?id=999999` | Settled screen/scroll reviewed |
| `/owner/inquiries?id=110` | Settled screen/scroll reviewed |
| `/owner/transport` | Settled screen/scroll reviewed |
| `/owner/transport-history` | Settled screen/scroll reviewed |
| `/owner/not-a-real-section` | Settled screen/scroll reviewed |

## HTTP

35 route-file templates expanded into 75 bounded requests, including the mobile
catch-all resources. Public reads, anonymous denials and empty invalid mutations
are entry/boundary evidence; successful write jobs are documented separately.

| Method | Path | Status | Scope |
| --- | --- | --- | --- |
| POST | `/api/analytics/network-visit` | 400 | empty invalid anonymous mutation |
| POST | `/api/analytics/visit` | 200 | empty invalid anonymous mutation |
| GET | `/api/attention` | 401 | public read or anonymous denial |
| POST | `/api/attention` | 401 | empty invalid anonymous mutation |
| POST | `/api/auth/email/start` | 400 | empty invalid anonymous mutation |
| POST | `/api/auth/email/verify` | 400 | empty invalid anonymous mutation |
| POST | `/api/auth/review` | 400 | empty invalid anonymous mutation |
| POST | `/api/catalog/preferences` | 200 | empty invalid anonymous mutation |
| POST | `/api/catalog/reports` | 400 | empty invalid anonymous mutation |
| GET | `/api/discovery?scope=businesses` | 200 | public read or anonymous denial |
| GET | `/api/health` | 200 | public read or anonymous denial |
| POST | `/api/inquiries/999999999/read` | 401 | empty invalid anonymous mutation |
| POST | `/api/inquiries` | 400 | empty invalid anonymous mutation |
| GET | `/api/mobile/v1/missing-audit` | 403 | public read or anonymous denial |
| POST | `/api/mobile/v1/missing-audit` | 403 | empty invalid anonymous mutation |
| PATCH | `/api/mobile/v1/missing-audit` | 403 | empty invalid anonymous mutation |
| DELETE | `/api/mobile/v1/missing-audit` | 403 | empty invalid anonymous mutation |
| GET | `/api/owner-transport` | 410 | public read or anonymous denial |
| POST | `/api/owner-transport` | 410 | empty invalid anonymous mutation |
| GET | `/api/page-drafts/999999999/media/missing-audit.png` | 401 | public read or anonymous denial |
| POST | `/api/page-drafts/999999999/media` | 401 | empty invalid anonymous mutation |
| POST | `/api/page-drafts/999999999` | 401 | empty invalid anonymous mutation |
| GET | `/api/page-media/999999999/missing-audit.png` | 404 | public read or anonymous denial |
| GET | `/api/places?country=ET&q=Addis` | 200 | public read or anonymous denial |
| GET | `/api/producer-verification/evidence/999999999/location` | 401 | public read or anonymous denial |
| POST | `/api/producer-verification/evidence` | 401 | empty invalid anonymous mutation |
| GET | `/api/public/showroom-status?handle=selam-weave` | 204 | public read or anonymous denial |
| GET | `/api/public-support/attachments/999999999` | 410 | public read or anonymous denial |
| GET | `/api/public-support` | 410 | public read or anonymous denial |
| POST | `/api/public-support` | 410 | empty invalid anonymous mutation |
| DELETE | `/api/public-support` | 410 | empty invalid anonymous mutation |
| GET | `/api/signup/handle` | 401 | public read or anonymous denial |
| POST | `/api/signup` | 401 | empty invalid anonymous mutation |
| GET | `/api/support/999999999/attachments/999999999` | 404 | public read or anonymous denial |
| POST | `/api/support/999999999/read` | 401 | empty invalid anonymous mutation |
| GET | `/api/tracking/missing-audit` | 410 | public read or anonymous denial |
| POST | `/api/tracking/missing-audit` | 410 | empty invalid anonymous mutation |
| PUT | `/api/tracking/missing-audit` | 410 | empty invalid anonymous mutation |
| PATCH | `/api/tracking/missing-audit` | 410 | empty invalid anonymous mutation |
| DELETE | `/api/tracking/missing-audit` | 410 | empty invalid anonymous mutation |
| POST | `/api/transport-partners` | 410 | empty invalid anonymous mutation |
| GET | `/api/transport-plan` | 410 | public read or anonymous denial |
| POST | `/api/transport-plan` | 410 | empty invalid anonymous mutation |
| PUT | `/api/transport-plan` | 410 | empty invalid anonymous mutation |
| PATCH | `/api/transport-plan` | 410 | empty invalid anonymous mutation |
| DELETE | `/api/transport-plan` | 410 | empty invalid anonymous mutation |
| GET | `/auth/callback` | 307 | public read or anonymous denial |
| GET | `/media/missing-audit.png` | 404 | public read or anonymous denial |
| GET | `/sitemap.xml` | 200 | public read or anonymous denial |
| GET | `/sitemaps/0` | 200 | public read or anonymous denial |
| GET | `/api/mobile/v1/market` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/featured` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/shops/selam-weave` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/shops/selam-weave/revision` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/shops/by-id/999999999` | 404 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/places?country=ET&q=Addis` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/categories` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/handles?handle=selam-weave` | 200 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/session` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/home` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/business` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/handle` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/inquiries` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/producer-verification` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/support` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/media` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/attention` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/page` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/account` | 401 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/buying` | 410 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/transport` | 410 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/tracking` | 410 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/transport-plan` | 410 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/transport-partners` | 410 | native public read or anonymous private denial |
| GET | `/api/mobile/v1/owner/transport` | 410 | native public read or anonymous private denial |
