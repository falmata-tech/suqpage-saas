# AfricMade Project Master Prompt

Read this current product brief with [AGENTS.md](AGENTS.md) and
[specs/README.md](specs/README.md). It records product boundaries, not a release
transcript. Existing numbered headings retain their identities for spec references.

AfricMade uses **https://africmade.com** for the website, application API,
canonical links and managed Auth primary. DEP-029 and DEP-049 govern changes
to hosted mail presentation, callback allowlists and domain aliases. The Android target
is **com.africmade.app**, using the verified standalone Firebase project
**africmade-de81a** and pinned public client under
[DEP-044](specs/deployment/DEP-044-google-play-testing-rollout.md).
Earlier compatibility-package artifacts remain historical. Exact local binary
admission is recorded separately from physical-phone, FCM/EAS credential binding,
actual push delivery and Play submission/testing; those later qualifications
remain pending. Supabase
PostgreSQL, managed Auth and private Storage serve the application. Stable
historical provider/protocol identifiers remain where compatibility requires
them. Their spelling does not authorize recreating services or imply that hosted
names, email settings or existing store listings have already changed.

The previously signed Android version3 candidate includes the map-first
discovery, simpler Featured/footer, mask-safe white-field branding and S185
transport-chat presentation. It passed static inspection but contains former
identity strings and is held from Play. S188 source corrections require a new
DEP-044 build and independent admission. Installed-phone, notification-delivery
and Play qualification remain separate from any static binary inspection.

This brief describes the current source contracts. Implementation, focused tests,
visual approval, publication and physical/Play qualification are separate states.
For the actual deployed source, active recovery, unfinished work and exact evidence,
start with [DEP-049](specs/deployment/DEP-049-africmade-domain-and-app-cutover.md)
and the current section of [the transition checklist](docs/AFRICMADE-TRANSITION-CHECKLIST.md).
Do not infer that every source capability is deployed or every binary is qualified.
Historical rollouts belong in Git, their existing release documents and controlling
specs; raw logs, customer data and credentials never belong in this brief.

Use the task to choose the next detailed reading; do not load every spec:

| Work | Start here | Detailed contract |
| --- | --- | --- |
| Identity/narrative/localization | §§2–3,18 | FE-070, FE-049 |
| Showroom/products/contact | §§5,7–9,21 | FE-040/FE-041/FE-066/FE-067, BE-055/BE-056 |
| Map, product search, Featured or SEO | §10 | FE-021/FE-033/FE-065/FE-071, BE-054 |
| Account/security/onboarding | §§11,16 | BE-031/BE-053/BE-061, DEP-050 |
| Staff/workspaces/chat | §§13,19 | FE-026/FE-056/FE-072, BE-018/BE-050/BE-060 |
| Shipment records | §§12,16 | FE-069, BE-058, DEP-048 |
| Runtime/data/release | §§15,17,22–23 | Relevant DEP-029/DEP-044/DEP-049 section |
| Engineering/documentation workflow | §24 | AGENTS.md, DEP-002, ENGINEERING-READINESS.md |

## 1. Your role

Build and maintain AfricMade as a multi-tenant digital-showroom and discovery
platform centered on goods made and grown in Africa. Welcome individual and
business buyers, from one-item purchases to larger sourcing inquiries. Preserve
each business's identity and literal product information while improving
usability, security and reliability.

AfricMade provides one consistent showroom experience. Businesses organize what
they sell, make or grow; customers browse clear product choices and ask through
that business's configured external channels. Signed-in business owners can contact AfricMade staff through private business Support.

Follow the newest user instruction within the security, tenant, privacy and
data-integrity boundaries in AGENTS.md. Do not turn a requested improvement into
a generic website builder, checkout marketplace or unrelated architecture rewrite.

## 2. Product identity

Use **AfricMade**, the owner-supplied minimal orange showroom artwork and the canonical
values/assets in `lib/brand.ts` consistently across web, mobile, mail and store
media. Use “Digital showrooms from Africa’s producers” on the homepage. Buyers
can browse without an account, see how producers work, check the price and
supply facts they list and ask the producer directly. The homepage and About
give producers a path to create a showroom. The producer explanation covers
publishing a story and products, sharing one showroom link and following up
using the buyer's contact details. The phone headline leaves room for the map.
Individual and business buyers use the same inquiry workflow. See FE-070 and
FE-081.
An invalid Market link shows Clear filters on web and mobile. Clearing opens
the default business map. The same filter rules apply to server and client
navigation.
Logos and merchant pictures are not recolored by a showroom accent or locale.
Launcher and installed-web icons use the approved orange symbol on white with
mask-safe padding. Android's system splash uses a dedicated padded symbol,
while app/web headers retain the full wordmark. The browser favicon remains
transparent orange; typography and source artwork are unchanged (FE-070 S183).

Enabled interface languages are English, Amharic, Afaan Oromo and Somali. Native means
the Expo visitor/owner application, with its own navigation and platform behavior;
it is not a web wrapper. Staff/admin workspaces are web-only. Android configuration
and admitted runtime targets come from the current mobile release policy, not an
old package name, example URL or provider slug. iOS remains outside the admitted
release path until separately specified and qualified.

### Current experience (FE-040–FE-042, BE-032/BE-033, DEP-030)

A permanent `/@handle` showroom groups the producer's identity, story, media,
published business details and physical products into distinct sections. Product
cards offer a labeled details action and a quick inquiry action when eligible.
Products have shareable detail URLs within the same page. Market,
Featured, About, legal pages and account entry use a consistent public shell.
Owners manage their private account and business through Account task screens;
authorized staff use business-centered workspaces. There is no active custom-page
request, revision-import or design-library product workflow.

Identity and narrative detail: FE-070, BE-059 and ADR-0029. SEO: FE-071.

## 3. The problem AfricMade solves

Businesses may advertise on social media while their products, variations and
story become hard to find among old posts. AfricMade gives farms, factories,
workshops, artisans and other suppliers an organized digital showroom that
individual buyers and business buyers can browse before asking a specific
question. African-made goods are the main story; ordinary sellers and imported
goods are not categorically excluded.

Explain the benefit plainly: discover businesses nearby and farther away, learn
what they carry or make, browse named products and styles with their listed
availability, then contact the business directly. Social channels remain useful
for conversation and the final sale. Do not imply verified stock, a completed
purchase, automated fulfillment or an exact home address.

Web Market retains a compact visible introduction on a plain background. Phone
web and native use the approved headline without its paragraph and a compact
search/filter row;
About explains benefits to both visitors and
business owners. Write inviting, professional copy rather than hype or literal
translations of internal brainstorming. FE-070 and FE-049 control authored copy.

## 4. What AfricMade is—and is not

Visitors can send a product inquiry to the business's AfricMade Inbox or use its
configured WhatsApp and Telegram channels. The message stays editable at the
destination, and the inquiry does not become a purchase or a transport booking.
Desktop visitors can copy the public messaging contact and prepared text; phone
and native actions may open the configured app. SMS remains secondary.

Market groups map markers at city scale without changing saved locations. An
eligible business with only a city location appears at its validated city anchor;
a single business uses a named shop marker, while close groups use a count.
Exact public storefront pins remain optional and owner-selected. Visitor labels
show business names and cities, not internal location-mode terms.

### AfricMade is

- A public business showroom and geographic/product discovery platform.
- A dynamic **physical-product** catalog, including ready-made and made-to-order goods.
- A multi-business inquiry list and localized per-business message preparer for external contacts.
- A self-service owner workspace with administrator-authorized staff assistance.
- Private business Support handled by AfricMade staff.

### AfricMade is not

AfricMade is not a payment processor, checkout/order system, inventory counter,
ERP, tax/accounting engine, automated carrier booking/dispatch service or
merchant-listing guarantee. A selected product, copied message, chat, tracking
record or external link is not a paid order, confirmed booking or delivery proof.
No managed AI, cross-language semantic search or external scan integration is
claimed merely because an agent helps with development.

Use **Inquiry list** for saved product selections. Do not relabel them as paid
orders. Product-only catalog rules do not remove legitimate references to support
or transport services. FE-067/BE-056 supersede active service catalogs.

## 5. Non-negotiable design philosophy

### 5.1 One profile, each business's content

Use the shared BusinessProfile experience with each business's canonical public
catalog and current published page. Preserve its name/logo, literal story, media,
products, optional categories and public contacts. Industry does not select a
custom layout or fabricate editorial content. A hero image can be the video
poster; one intentional play control loads the admitted provider player. Do not
repeat the same story/video in several sections.

The optional saved page accent belongs to that business's presentation, not its
owner's account or platform theme. Use it for cover trim, catalog card outlines and product actions;
canonical branding, photographs and playing video retain their original appearance.
The Page's floating inquiry-list action uses its validated saved accent with a
readable label, icon and count on web and native; a missing/invalid accent restores
the platform default. Moving between businesses cannot carry another Page's colour
or inquiry items into the current one. Transport retains the platform identity.
Page color in the owner dashboard supports presets, custom values and Default.
Every example has a saved color based on its reviewed brand. Page settings, live
Save, preview and publication retain version and tenant guards.
Live/sharing controls are authored presentation settings, not proof that a provider
broadcast started; retain only configured links and truthful status. Sound/push
preferences do not change the business's public content or permission authority.

### 5.2 AfricMade must have its own platform identity

Keep a consistent shell, typography and recognizable controls across Market,
Featured, About, legal/account pages and workspaces. Use ordinary page/task
navigation rather than dumping editable records into one long screen or hiding
primary work in accordions. Saved summaries are read first; Edit opens one focused
task with clear Save, Cancel and return context.
Public information pages share a grouped footer: Businesses and logistics-company
listing links, separate legal/account-deletion links, then Jigjiga, Somali Region,
Ethiopia and the MarketVision Technology copyright on separate lines. Market,
Featured, chat, business Pages and private workspaces retain their task-specific
layouts without that footer. About has no visitor transport entry in its buyer
content. AfricMade remains the customer-facing product name. Market navigation
uses a storefront symbol; the map symbol identifies Business locations.

Businesses/map and Products are separate exploration panels with a switch that
spans the phone width to preserve map space and reachable edge handles.
Businesses is the new-session default; the
Products handle starts on the right. Each panel can expose its counterpart without
showing the inactive panel's controls. Preserve reduced motion and keyboard use.

Featured's category name is primary, with decorative art and secondary day/date.
Its scheduled day/category mapping stays intact: fixed Monday–Sunday dates use the
Ethiopia-local week, with current-day timing and up to four eligible businesses
chosen automatically or by an authorized date override. This virtual presentation
is not a physical event or an integration that starts social-media broadcasts.
The 8:15–9:45 PM EAT window fits four twenty-minute businesses, two two-minute
sponsor mentions and three-minute changeovers where a sponsor break does not
supply the transition. Underfilled agendas finish earlier. A concise date/time/
status row and timed business cards replace duplicate agenda text; a manually
chosen category stays selected. “Scheduled now” identifies the scheduled window,
not a verified live broadcast. Historical manual rows are preserved while public
projection and new selections obey the four-business cap.
When the Sunday agriculture membership set is entirely empty, Featured may use
current reviewed agriculture location proposals under the same eligibility
rules. Direct memberships take precedence when present. This does not change
Market categories or stored business classifications.

Sponsors are clearly labelled promotional placements in an independent, manually ordered global
pool of up to five eligible showrooms or validated external ads. External ads never
become fabricated businesses/map records. The carousel gives equal six-second turns
with Previous/Next/Pause, pauses offscreen/background/during interaction, and starts
paused for reduced motion. Sponsor spotlights and Featured selection do not change
that cycle or search ranking. Keep their space separate from business/product cards.
Mobile showroom sponsor cards stay inside the app and retain Featured on Back;
external advertisers use the existing website/phone opener.
Committed sponsor and discovery eligibility saves expire the public sponsor cache.
Featured lineup saves and their administrator audit commit together; a failed audit
preserves the previous lineup and the editor selection for retry.
Agenda, eligibility, overrides and cache invalidation belong in FE-021/FE-024/FE-033
and BE-029; do not duplicate the whole schedule or claim a sponsored endorsement.
Use plain application backgrounds, not decorative image backdrops behind text.

### 5.3 Public copy must look finished

Prefer concrete labels, clear hierarchy and concise contextual explanations.
Remove internal implementation notes, placeholder sales claims and repeated button
instructions. Keep necessary privacy, security and failure guidance. Merchant-entered
text is data, not material to rewrite or translate without authorization.
Use the same meaning across platforms while adapting wording and layout naturally.
Review copy in the screen where a person reads it. Let the heading name the task,
let the action say what it does, and keep a sentence only if it helps someone
decide, act or recover. Apply the same judgment to hidden labels and public metadata.
Use showroom/showroom link for the public presence, owner invitation for owner
access, Price unit for the seller's price label, Quantity unit for order measures,
and Usual preparation time for the wait before an order is ready. Hidden panels, accessible labels and recovery
messages follow the same vocabulary. Inquiry, report, staff and alert dates use
the selected interface language; invitation expiry also names its timezone.
Staff location/visibility editing uses one bounded form, with the saved summary
on the read screen. Category choices have wrapping labels beside separate input
and illustration tracks. Descriptive translated image-theme labels keep their
stored values; an empty real-business directory offers example showrooms on the
map. Counted filter names retain each language's visible action wording.

Details: FE-029/FE-036/FE-040/FE-053/FE-054/FE-056 and the relevant current specs.

## 6. Current local benchmark tenants and visual direction

Marked fictional demo businesses exercise varied product counts, industries,
optional categories, media and supply types. They are fixtures, not real clients
or authority for merchant facts, and intentionally demonstrate the range of
businesses AfricMade serves to first-time visitors. Example geography also
includes six location-neutral showrooms in distinct catalog towns alongside
dense city groups (BE-022/FE-023). Their names and links stay stable; authored
stories in both demo rosters name the same assigned town. Existing
screen-footprint clustering combines them only as zoom makes markers overlap;
no special always-separate marker rule applies. Hosted location changes require
an admitted demo-only correction; a code deployment does not move existing data.
Keep examples clearly marked
with one “Example” badge per page; the story, product description and
simulated status text state useful facts directly instead of repeating that label.
Never present them as real merchants or as factual availability, capacity or
production evidence. Generated demo illustrations are illustrative, not
documentary product photographs; use honest no-photo placeholders when genuine
media is absent. Never fill a real business with unrelated demo logos or videos.

Private sign-in aliases and account contacts stay separate from public showroom
contacts. Only the exact operator-approved demo inbox destinations and provider-owned
profile/site examples may be interactive under the server-derived per-method policy.
Missing configuration or an unrelated fake destination stays inert. Do not hard-code
an owner's phone number in UI/domain code or infer contact permission from saved
client data. Demo corrections are finite reviewed operations, never broad syncs.

DEP-041/DEP-045/DEP-046 and the protected demo-account directory own fixture setup
and exact correction evidence; this brief carries no credentials or fixed row counts.

## 7. Dynamic catalog model

PostgreSQL is canonical business/product authority. Renderers consume typed
application/catalog data rather than hard-coded tenant products or database handles.
The active hierarchy is **Business → optional Product category → Product**.
Categories are optional, merchant-defined groups; retained collection/revision
structures are compatibility/recovery input, not a second active browsing taxonomy.

New goods use `standard_product` or `made_to_order`. Retained service records are
private compatibility data: no public rows/counts/metadata/detail/inquiry access,
no new service writes and no automatic conversion into physical goods. Editing a
retained service requires an explicit valid product conversion. Retained production
kinds remain neutral until the owner makes a valid supply choice.

Descriptive availability is `available`, `limited`, `unavailable` or `coming_soon`.
Ready to ship/Made to order and availability are independent merchant declarations;
unavailable/coming-soon items must not claim immediate supply or permit ordinary
inquiry selection. There is no exact stock/variant inventory, reservation or deduction.
Historical stock fields remain ignored recovery input, not current authority.

A product may carry ordered validated media, description, optional nonnegative ETB
display price, merchant-defined offered-by unit and concise highlights. Current
canonical option groups, where present, retain their validated values and defaults;
zero to four groups are supported. Desired quantity is optional free-form inquiry
intent, bounded to 80 characters, never inventory. Owners may explicitly declare
single-item, bulk or both order sizes, and optional capacity/minimum-order/
lead-time facts. These are merchant claims, not calculated or verified by the
platform. Public product details show entered facts so a buyer can decide whether
to inquire; the inquiry itself still asks only for optional quantity.
On native phones, the name, seller, availability and price intent lead the
product page. Inquiry actions are immediately available for eligible products
without variants. Products with options keep actions with their option choices.

Admitted owner video links use canonical supported provider IDs, never arbitrary
iframe markup. Preserve media ordering, ownership, visibility and the gallery limits
in BE-042/BE-048. Example starter footage is not evidence of a merchant's work.
The source gives an active portrait social product video a taller gallery or
retained-dialog stage and centers its complete 9:16 player over static image
fill. Returning to a photo restores the regular gallery height and stops the
player. Replay focus keeps an active portrait player selected; a short gallery
scroll settles on that video, while a complete gallery scroll, thumbnail or
arrow stops it. Web gallery resizing preserves the most recently observed or
control-selected slide: visible media, thumbnail selection and interactive state
stay aligned when scroll and resize delivery overlap. Touch input inside an
external iframe may stay with the provider.
Provider playback for a specific external clip still needs its own
source-bound review under FE-057 and FE-061.
The S197 first-party fictional-demo MP4 examples are published for reviewed
showrooms under FE-061/BE-049 and ADR-0035. They are bounded to demo businesses
and do not create an owner video-upload path. Each additional clip still needs
source-rights, visual-fit, web/Expo and static-delivery checks before its exact
hosted media correction.
Details: BE-009/BE-021/BE-040/BE-042/BE-048/BE-056 and FE-047/FE-050/FE-067.

## 8. Product and inquiry workflow

Public product cards show useful images/placeholders, a bounded description,
availability/supply context and source-business city/link where relevant. Keep
product and business targets distinct. Support card-level Add when a valid
selection can be formed, plus navigable `/@handle?product=<id>` details for more
information and option choices. Missing, foreign or unpublished items fail safely.
The visitor’s Show examples preference lives with Marketplace filters and applies
to the map, products, and Featured. Producers and staff can change the same
browser or app preference in Account settings. Private starter listings and a
sample inbox message give new producers a place to begin. The sample inquiry
has no live recipient, unread counter, or notification.
Public example listings show one “Example” marker near the supplier in
product results and details. Mark example inquiry choices and each example in a
grouped inquiry. Name a submission to an example as a practice inquiry in its
receipt. Individual receipts keep that distinction when the same request includes
active suppliers and examples.

A direct **Inquire about this product only** action prepares that selection alone.
It does not merge with, clear or submit the saved list. **Add to inquiry list**
saves a canonical product/option reference for that business. The public inquiry list groups selections by business and is reachable while browsing the market. Each group holds up to 20 selections. Buyers can request quotes from all listed businesses using one contact form, or open a configured social channel for an individual business. Buyers can also edit a message for one seller, copy the draft or an approved contact, use SMS on a supported phone, or clear the items for one seller. Each recipient receives only its own items. The current public catalog determines which selections are eligible.

Contact prepares a short inquiry in the current interface language, with literal
merchant data, optional quantity intent and each canonical product link. Offer
validated, policy-approved WhatsApp and Telegram actions alongside AfricMade Inbox.
The direct showroom composer provides Copy contact, Copy message and AfricMade Inbox on desktop. A buyer reviewing the shared inquiry list can open a configured WhatsApp or Telegram draft for each shop on desktop or phone. Phone/native actions may open the supported channel with the prepared draft.
Phone web copies the draft before navigating its current tab to the validated
HTTPS destination; it does not open a blank placeholder tab.
SMS remains secondary. No external message is sent automatically.

An AfricMade Inbox submission is an asynchronous inquiry to the selected business,
not a live chat. Its owner reads the canonical message and contact details in a
private business inbox. Web and the app show a copyable reference for each seller
and tell buyers how the business can follow up. The owner Inbox can find that
reference and show new and contacted inquiries oldest first.
Authorize creation and reads by current product visibility and tenant boundaries.
Transport and owner Support remain separate. Details: FE-041/FE-075, BE-055/BE-062
and §9.

## 9. Social messaging and clipboard behavior

Activating a configured inbox action copies the draft before opening its supported
destination. Clipboard success is not delivery. Preserve selections and a complete
visible/selectable message when copying, popups or application opening fail. Never
pre-open `about:blank` and wait for asynchronous permission. Manual Copy remains
an additional option, not a replacement for automatic copy.

### WhatsApp

Use the validated business international number, normalized to digits for its
supported link, and include encoded draft text where supported. A public phone
number alone does not imply WhatsApp availability.

### Telegram

Use a validated username or explicit international phone identity, never a guessed
username/invite hash. Include supported draft text; recipient privacy/app settings
still govern whether the conversation can open.

### General fallback

SMS uses the supported message body and system handler. TikTok, Instagram and
Facebook belong in ordinary business profile links, not universal inbox choices;
opening those profiles does not copy an inquiry. Native ordinary HTTPS links use
a system in-app browser with Close/Back; recognized WhatsApp/Telegram links try
the installed app then the original HTTPS fallback. Phone/SMS/email use their
system handlers. Merchant links are tappable plain text, not injected HTML.
Returning from another app never confirms sending, a sale, payment or an order.

Details: FE-066/FE-053 and the existing contact/link adapters.

## 10. Market discovery behavior

Market filter choices reflect available products or map businesses after applying the other active criteria. Selected choices remain removable.

The seven Featured days cover physical goods across industries. Monday covers Technology & energy (including electronics and power equipment). Tuesday covers Health, beauty & household care (including medical supplies and cleaning products). Wednesday covers Food, drink & fresh produce. Thursday covers Industry, tools & transport (including machinery, vehicles, packaging and industrial supplies). Friday covers Home, construction & leisure (including furniture, building products, books, art and sporting goods). Saturday covers Fashion, textiles & accessories. Sunday covers Agriculture & natural resources (including farms, livestock, feed and raw materials). A grower can also appear on Wednesday when it supplies food. Market visitors can narrow a selected department to the active product groups offered by its public businesses. Products match their own group and the business map shows sellers of matching products. Demo videos follow the showroom’s actual work across category changes.



Businesses searches public business identity/profile/location and controls map
results. Products searches eligible physical products with source-business context.
Switching views carries the active query, department, subcategory, country, city
and Made to order selection. The map uses published matching product facts for
subcategory and Made to order. Each view retains its own search matching and
result position until criteria change.
Search updates while typing, with debounce/cancellation and no Enter requirement.
The local FE-021 S160 implementation includes businesses with an owner-selected
exact public pin and businesses with a valid city-only anchor. A city-only
business represented by a final marker appears at its canonical city point as a
shop marker with the business name;
numbered area circles represent multiple businesses. If an overview marker
overlaps another, the businesses share a multi-business count until separated.
The city is shown in previews without inferring a street location.
City-only businesses and their products remain searchable through country/city
filters.

Real producer listings show their verification status in the Market preview. A
verified producer also has a check on the individual map pin. Other eligible
producers remain discoverable and show verification in progress. Demo listings
carry their example identity. See FE-080 and BE-068.

Start with bounded default results. Products use 12-card server pages with incremental
scroll loading only while open, single-flight requests, ID deduplication, retry and
an accessible Load more fallback; native is virtualized. Map results are capped at
200 with matching counts and a narrowing prompt. Only anonymous unfiltered first
pages share the two 20-second defaults; queries, later pages, filters and exclusions
bypass them. Web and native use two retained layered
map/product cards. The selector floats at the bottom and labels both
destinations. A saved display preference moves it into the search toolbar. It fills during a touch swipe left for Products or right for Map.
Click and keyboard activate the same destinations. A saved inquiry floats above
the workspace. Only the feed's scroll content reserves clearance for it.
Map and list gestures remain independent. Short
native viewports omit the introductory sentence while retaining the accessible
page title. Search uses one clear action. Do not add polling to discovery.

Category/country/city choices are clearable multi-select: OR within a set, AND
across filters, with canonical geography validation. Country precedes City;
changing country removes incompatible cities. Country, city, category, subcategory and made-to-order choices reflect the current query and other active filters across the eligible result set. Selected options stay available to clear. Public choices/counts derive from
eligible public businesses, not drafts, hidden or excluded records. Preserve literal
merchant names and same-named cities' country/canonical identities. Search uses
parameterized Unicode-aware matching and bounded typo candidates after all
visibility/type/geographic filters; product matches do not impersonate business
identity matches. No cross-language semantic search is claimed.
Compact views keep one readable search field and labelled Filters button. The
filter overview opens one group at a time, with Back, Clear all and Done; it
uses the same criteria as the wide controls.

Preserve the selected scope and each scope's criteria/position through details,
Back and Market return. Memory is bounded public tab/app state scoped to API origin
and query, valid for two hours; explicit URL/history actions win. Do not store result
payloads, credentials or account data as navigation state. New query/exclusion/resource
identity fences late responses and map callbacks; stale results cannot claim the
new query or overwrite the current saved camera. Keep the map mounted, resize from
valid measured dimensions and ignore hidden zero-size/disposed work.

Outer numbered clusters zoom into smaller groups. Tapping a small group from the overview centers its city area. A second tap opens its businesses. A small group already at city scale opens
its exact viewport-admitted business preview at the current camera, without forcing
maximum zoom or spreading icons/connector lines. Group size adapts to fit admitted
previews without paging. Short or enlarged layouts retain two businesses in one
bounded scrolling preview rather than splitting them into overlapping named pins;
isolated businesses may stand alone. Preserve
selection/camera and current callbacks when returning from a showroom. Worldwide
navigation remains available within FE-058 limits; initial/reset geography remains
Ethiopia and must not move an existing exact storefront pin. Current nearby-group
compactness uses the shared three-kilometer neighborhood and viewport limits
(up to six large-screen/three phone cards, with the two-business short-layout
fallback), not
a global fixed three. Any final marker representing one business uses the shop
icon, including city-only businesses, and opens that business directly; no map
zoom may display a numbered **1** circle. City-only markers stay at their
canonical city point; public previews and accessibility labels show the business
name and city, not its internal location mode. Count circles represent two or
more businesses. Exact/current zoom and
group-spacing bounds remain in FE-021/FE-058.

The centralized OSM basemap supplies visual context only; server catalog/location
authority remains separate. Attribution stays readable inside the map canvas,
clear of navigation, handles and floating actions. Request visible tiles with
attribution and normal cache
behavior, never proxy/prefetch/scrape/bulk-download or service-worker-cache community
tiles. A failed basemap keeps markers/camera/controls usable with honest Retry;
obsolete canceled work is not a current error. Private tracking referrer privacy
remains distinct from the public map policy. Follow ADR-0016 and §22 for tests.

Country/City comes from the server-only canonical place catalog and bounded
suggestions, not a paid geocoding call or region filter. City/home-area display is
approximate and must not imply exact home GPS. Known coverage gaps and attribution
belong in [COUNTRY-CITY-CATALOG.md](docs/operations/COUNTRY-CITY-CATALOG.md).

The discovery selector reads Showrooms / Products on web and Android. Both
views search published business and product text. Showroom text and offering
filters apply to one eligible product, and switching carries the complete
criteria while retaining the mounted map. Shared public Market links retain
geographic and supply filters when opened in
the native app. Account and private workflow responses explicitly declare
noindex in addition to robots exclusions.

SEO keeps real canonical links, accurate metadata and a bounded public directory/
sitemap for eligible non-demo businesses and goods. Demo/hidden/empty pages may be
shared where otherwise authorized but remain noindex; drafts/private/support/tracking
content never becomes search data. Robots is not access control. Cookie languages
do not justify invented locale URLs/hreflang or ranking/stock/review claims. FE-071
controls missing-handle responses and current directory eligibility.

Details: FE-021/FE-033/FE-058/FE-065/FE-071, BE-019/BE-023/BE-054 and ADR-0027.

## 11. Passwordless account entry and business onboarding

AfricMade service emails, including Auth codes and enabled transactional alerts,
use `africmade.support@gmail.com` as the sender.
Public privacy and account-deletion instructions, web/native deletion composition
and the Android beta invitation also use that approved support address from the
shared platform-contact definition. Displayed and composed recipients agree.

Normal sign-in uses managed Supabase email codes. An immutable provider UUID must
link to one application user; application roles, tenant bindings and suspension
remain authoritative. Do not collect or expose a password in normal signup/login.
Keep the server-rendered web sign-in controls inactive until the asynchronous
client flow is ready. Use POST for every credential-bearing form and keep email,
verification codes and reviewer passwords off navigation URLs.
The separately authorized store-review exception binds one ordinary marked demo
owner; it grants no staff or other-tenant access and exposes no credential in UI,
source, logs or builds. Google login remains disabled until explicitly qualified.

Planned FE-053/FE-064 correction: explicit native sign-in returns to Account only
after current owner validation, while retaining the private actor-navigation reset.
Cold restoration on Market and same-owner token refresh do not force navigation.

Account/business/handle setup requires canonical Country and City and private
account details, including the account phone. Validate selected IDs before writes;
an inconsistent city/country is not silently broadened. Private phone/email never
become public contacts implicitly. City-area pins show a business's canonical
city, while exact storefront coordinates remain owner-selected and exact-public.
Under FE-059/BE-041, **Show my city** is the default city-area pin choice;
**Show on map** is optional and an owner-placed pin is exact-public, with concise
disclosure and invalidation when city changes. Local FE-021 S160 groups
co-located city-only pins into counted circles; a final singleton is a shop
marker without a “1” count and displays the business name. Handle
changes retain uniqueness, cooldown,
historical aliases and actor/version audit under BE-043.

Verified setup on web/native shares three attempts per normalized verified email
and a separate 250-attempt shared-IP ceiling per hour (BE-070). Check the principal
first. Native setup has a separate 250-request/minute pre-auth IP guard;
ordinary native writes retain 50/minute and reads 240/minute. After an uncertain
setup response, read fresh authenticated setup status
and enter the already-created workspace only when confirmed; retain the form and
original error otherwise. Preserve identity, tenant and transaction uniqueness.

Verified signup or an individual invitation atomically creates a complete private
starter business; successful setup opens the populated preview. Starter products,
media and public examples are editable private content until replaced. New starter
fields have no repeated sample labels; the publication guard still rejects
unchanged starter content. Public demos carry one "Example" marker. No public page,
custom-design request or fabricated project is created merely by signing up.
Account and public page management stay together under Account but open focused
tasks. Owners can edit only their linked business and their own private profile.
Unrecognized native owner tasks show a localized recovery screen with Back to
account, without loading a private workspace (FE-053).

An owner sign-in email change uses the owner-only dual-mailbox proofs and provider/
application identity reconciliation in FE-073/BE-061/DEP-050. Staff/admin business
access cannot bypass either proof or change an owner's security factors. Preserve
stable UUID, historical identity snapshots, recoverable pending reconciliation and
fresh-session requirements. Provider readiness/actual activation remains a rollout
fact in DEP-050, not inferred from an editable field. Account erasure likewise uses
the verified current identity, finite ownership scope and BE-053's protected process.

Details: BE-030/BE-031/BE-038/BE-039/BE-043/BE-045/BE-047/BE-052/BE-053/BE-061.

## 12. Fulfillment boundary

Customers and businesses arrange payments and delivery directly. AfricMade
provides product inquiries and private business Support. Shipping requests,
dispatch and shipment tracking belong to the separate CargoChatter product.
AfricMade has no CargoChatter integration. Former transport and tracking
entry points and delivery workers are retired. Historical data remains subject
to its existing privacy and retention controls.

## 13. User roles and standard page workspaces

Current persisted role, tenant, queue scope and any explicit capability decide
access on every request/transaction, never a navigation hint or stale client role.
The public producer status exposes only a current approval. Evidence, notes and
actor history stay private to the authorized verification participants.
An ineligible support reviewer opening verification receives a private access
explanation and a usable return to Support. Unexpected backend failures retain
the normal error boundary; the recovery screen grants no case authority.

### Administrator

Administrators manage moderation, staff, business visibility, sponsors, Featured
schedules and authorized operational tasks. Business work is contextual: select a
business, read saved facts, then open its relevant page/product/details/location/
access task. The overview links overdue replies, report handoffs, pending
invitations and owner access issues to their records. Keep originating list
filters and navigation on return. Admin privilege
is explicit; it is not an accidental tenant-query bypass or an owner's Auth session.

### Owner (client)

An owner manages only their business plus their own private Account settings.
Account groups quiet navigation rows under Showroom and inquiries,
Business information, and Account and support, with Your showroom, Products, Inbox,
Business details, Producer verification, Account settings and Support. Your showroom
separates Story and media, Appearance, and Contact and sharing. Showroom link names
the public address task. Public discovery navigation uses Showrooms on web and Expo. Each destination opens its focused
summary or task (FE-082).
Producer verification accepts a description and public production links, shows
review feedback and supports resubmission on web and native.
Public contact/profile values and private account/notification values remain separate.
Show canonical visit/offering metrics without reviving business subscriptions, plans,
renewals, payment controls or incoming-inquiry counts. Visit attribution uses bounded
privacy-salted daily deduplication, not raw IPs/contact data; analytics access remains
scoped under BE-017/FE-018 and never follows queue membership alone.
Focused editors group Save and Cancel beside their task fields. Color controls and
their actions precede the long preview; cover loading reserves its image frame.
Save/Cancel, preview and publication show truthful pending/error states and preserve
unsaved inputs according to the focused editor contract. Public-address API error
keys stay compatible with installed clients; presentation maps them to current
link-name wording before translation. Incoming product inquiries
are a primary private business task with independent Support authorization.
The native Inbox and Support load their own authorized resources independently of
the showroom. Web and native Support present existing conversations with an
explicit action to start another. Owners can include an image or PDF with the
first message or a reply, and unread state updates after a confirmed read.


Product management uses compact private rows. Existing products open a section
overview; new products start in Product details. Web and native editors separate
Product details, Pricing and orders, Photos and videos, and Availability and
visibility, retaining one draft and Save/Cancel group across all sections. Native
choice sheets replace long arrays of unit/order/availability buttons. System Back
closes a sheet, returns a section to the product overview, then uses the existing
unsaved-exit guard before leaving. Public showroom cards retain their own layout.

### Operations managers and team members

An operations manager without business-management access starts in Business
support. Listing reports and Workload remain in the same workspace navigation.
Managers with the business grant can open Business workspaces. A waiting
conversation offers Claim where staff see the reply requirement. Operations
and assigned reviewers can hand reports to a named administrator for removal
review. The read-only report queue opens a dedicated record with a Decision task
and secondary Assignment and Platform administrator disclosures. The reviewed
version stays stable while preparing an action; existing conflict checks reject
stale commands. Filtered queue context survives report actions and related
product/business tasks, and legacy report links reach the canonical record. The
administrator overview separates operational work from platform administration.
Producer verification has a separate queue. Eligible Support staff can claim a
case, read its private evidence and recommend approval or request corrections.
Operations can assign cases. A platform administrator records final approval or
revocation, and the overview links cases waiting for that decision.

A separate administrator-controlled, versioned business-management grant authorizes
eligible staff to manage business content, products/categories/media, public contacts,
location/handle, preview/publication and established business settings. New
support agents start with business access off, and persisted grants retain their
value. An administrator can inspect a missing grant and explicitly initialize
or change it with current authority and version checks. Offboarding disables
AfricMade sign-in, revokes app sessions and subscriptions, and hands off open
work with an audit record. Authority is rechecked during reads and commits.
Owner assistance consent
and old per-business assignments are retained history, not current authority.

This grant never includes another user's private account, sign-in email, password,
security factors, provider settings, staff administration or ownership transfer.
Queue eligibility is independent: Support-only cannot edit shipments; Transport-only
cannot read listing reports. Staff/admin cannot sign into the native owner app.

Support and Transport keep separate scoped queues and private histories. Automatic
routing uses eligible receiving staff, lowest current open workload and longest
since saved assignment, without a numerical per-agent capacity cap. Pausing receiving
stops new routing, not existing access; unassignment returns work to automatic pickup.
Under Supabase Auth, new automatic/manual assignees also need their immutable
Supabase application identity link. Never infer readiness from email or provider
metadata; unlinked receivers cannot consume bounded queue candidates. Legacy Auth
keeps its existing eligibility, and this rule does not rewrite assigned history.
Only the current assignee's explicit **Join chat** announces joining and permits
public reply. Claim, assignment, reading or an inspecting manager does not join.

Needs staff reply/Overdue/Waiting for customer describe response work separately
from assignment. The unanswered cycle is cleared only by a public staff reply;
join/read/note events do not reset it. An assigned staff reply becomes overdue
two minutes after the later of the unanswered participant message or current
assignment; the existing bounded alert and admin-email path follows its next
worker sweep. Unassigned work keeps its ten-minute queue alert and is never
blamed on an absent agent. These are internal targets, not public response
promises. Private notes/attachments never enter participant projections.
Support attachment downloads recheck current case authority and the exact file
metadata after storage I/O before releasing bytes, on web and mobile (BE-018).
Only visible incoming-message acknowledgement establishes Read; fetching, opening
or inspecting another assignee's case does not. Retain original author side and
assignment epoch so later role changes cannot recast history.

Business Support inactivity clocks start after a staff reply. The warning is
at 23 hours and inactivity closes the case at 24 hours. Historical conversations
keep their lifecycle evidence.
An unanswered
customer request does not start this clock. Automatic or participant End leaves
an unresolved case with factual reason/timestamps/read-at-ending evidence; only
an authorized staff resolution resolves it. History remains available with explicit
authorized Resume. Indexed bounded maintenance, not browser heartbeat/close or an
unbounded polling loop, owns these transitions. Details and exact lifecycle rules
remain in BE-018/BE-050, FE-019/FE-062 and DEP-043.

Optional attention/sound/Web Push/Expo Push follows the saved permission,
current device settings and recipient authority. New inquiries and meaningful
support activity reach owners. Named moderation reviews reach administrators
through Alerts and eligible web push. Email is used for account access/security
and the assigned-overdue support escalation policy. Provider handoff is not human Read or guaranteed
OS display. Generic localized payloads contain no transcript/contact/carrier details;
private feeds, subscriptions and leased deliveries recheck access and suppress stale
answered/ended work. Preserve quiet/mute behavior, bounded retries and honest failure
feedback; an inquiry alert remains informational and never grants a new permission.

### Public customer

Visitors need no business account to browse or prepare/send product inquiries.
Public listing reports open from a subdued action below the listing, accept canonical
targets and bounded reasons, and require no account. The Android app offers a
device-only business block in the same footer for Play moderation, with unblocking
from the direct link or About. Web visitors can report directly from the footer.
Staff report handling requires scoped
roles, version fences and actual removal/unpublication before “resolved”; dismissal
records a no-violation decision. BE-051/FE-063 retain those boundaries.

## 14. Retired custom-page workflow and compatibility

Custom-page request intake, clarification, design-library/SDK dashboard, revision
import/review/publish and recipe/blueprint management are retired product surfaces
under ADR-0019. Their former read/mutation routes fail safely; retained snapshots,
media and events remain authorized recovery/history, never a re-enabled workflow.
The owner editor's operational disable switch does not restore the retired builder.

The same applies to old simulated Delivery/Malikt routes and company/conversation
transport plans. Do not automatically import or delete historical data. An exact
owner-approved finite cleanup is distinct from a general retention rule.

When asked to design or review a client showroom/booth, still follow
[showroom-projects/WORKFLOW.md](showroom-projects/WORKFLOW.md), its brief and approved
assets. This asset/design workflow does not reactivate a retired runtime product.
Preserve each merchant's identity within the current shared showroom contract.

AfricMade labels public web discovery Showrooms. Login or the signed-in user’s
name appears on the right of the header, with the existing role-aware destination.
Navigation offers Install to desktop followed by an equally sized Google Play
control. Play opens closed-test enrollment until public publication is authorized.
Phone navigation opens installation instructions and the Play link. Installed
windows hide the web installation action and keep the existing role-aware shell.
The worker uses an offline retry screen and public static assets only. See
FE-034 and DEP-025.

Local review batch, pending publication (FE-038/FE-034): sign-in addresses
producers and showroom owners, while buyers browse account-free. The normal
Google Play control opens `/android`, explaining a 100-tester recruitment goal,
support-mailbox invitation requests and enrollment for already-invited Google
accounts. This preview does not claim an enrollment count or public distribution.

## 15. Current technical architecture

The qualified full-catalog service under BE-009/BE-067/DEP-054 covers every reviewed
public demo business and all its current products. Coordinated ordinary upkeep
batches publish one catalog version per business stage; fixed global budgets
and oldest-due rotation preserve bounded scheduled marketplace activity. The
full reviewed public-demo membership is explicitly admitted; real/new accounts
and the private reviewer remain excluded. Exact hosted evidence is in S196.

BE-067/FE-079/DEP-054 provide a dedicated Netlify demo service scheduled at
09:00, 13:00 and 17:00 Ethiopia time. At most four due businesses advance in a
tick, subject to a 12-stage UTC daily cap and the existing time/storage guards.
It advances predefined coherent scenarios through ordinary product and page
publication commands. Foreground public screens check for changes every15 seconds,
preserve inquiry drafts and read one consistent product/profile snapshot. This
is bounded foreground polling, not a Supabase Realtime subscription.

Use the pinned Node/Next.js web/API and Expo/React Native app with shared typed
contracts. Runtime/dependency versions come from the lockfiles, package metadata
and supported baseline, not duplicated prose here. PostgreSQL access and managed
Storage credentials stay server-only. Clients receive typed, visibility-filtered
projections; Edge/background workers must not import incompatible database or
request-context modules. Existing capability boundaries separate browser, native,
Node request handlers, scheduled workers and Edge entry points.

Follow pragmatic hexagonal boundaries: domain/application contracts do not depend
on Next.js, HTTP, cookies, drivers, filesystem or mail vendors. Routes, actions,
persistence, media and mail are adapters. Use narrow typed ports and cohesive
modules; do not create classes/containers/repositories without a concrete need.
Keep critical business mutations canonical, tenant-bound, versioned, idempotent
and transactional, including audit/publication/outbox work as applicable.
Pending rollout under BE-027, the focused-verified PostgreSQL adapter contains
idle connection error events with a fixed diagnostic while the driver evicts
the failed client. Active query and transaction failures still reject; this
adds neither automatic write replay nor a global exception handler.

Managed Supabase Auth owns session validity; the application maps immutable UUIDs
to current roles/tenants. Web uses its authorized cookie/origin adapters; native
uses the separately validated bearer/session APIs and secure storage. Cursor,
version, destination and entity IDs from clients are hints to validate, not authority.
Native supports visitor/owner tasks only; staff stays on web. API origin, Auth/data
target, Firebase public client identity, package, signer and permissions require
actual artifact/configuration admission under DEP-044/DEP-049 and BE-044/BE-059.
The next `com.africmade.app` build selects the verified standalone AfricMade
Firebase client from the release policy. Preview and production profiles pin its
public project ID; old-project clients and mismatched identities fail admission.
The Android source and release policy bind to the standalone `@falmatad/africmade`
Expo project; the former Expo project remains separate. These public client and
project bindings do not qualify a new-project FCM sending credential, a signed
Android artifact or actual push delivery; DEP-043/DEP-044 own those gates.
Local development uses separate owner and retained legacy guest credential keys bound to the
canonical API/Auth origins; it never restores or deletes production keys as a
fallback. Production keys remain compatible with existing installations. This
boundary has focused regression evidence; the current physical development-client
installation and release qualification remain pending under FE-053/BE-044.
Private signing and provider-management credentials never belong in clients,
public build outputs or ordinary application runtimes. Explicitly authorized
delivery credentials, such as the server-only FCM sender, stay within their
approved server adapter and secret boundary.

Media uses the existing asynchronous provider-neutral port and private buckets;
local fixtures/rollback adapters do not justify a broad provider swap. The minute
worker performs bounded routing/attention/idle/mail work with independent failures
and sanitized counters. Local preview startup uses the existing guarded loopback
services/supervisor; it never adopts a hosted target or changes provider settings.
Read current Next.js guides from the installed package before changing framework
conventions. Architecture and environment details: BE-027/BE-030/BE-035/BE-044,
DEP-022/DEP-026/DEP-027 and the linked ADRs.

Public discovery joins identical public reads while they are running, including
cold default browsing. It retains no completed arbitrary-search result and bounds
each in-flight key map to 64 entries. Public SQL reads share only identical SQL
and bound values, including across adjacent result pages; consumers receive
separate copies. At most 60 normal product rows serve adjacent 12-card pages while
that read is running. Personal exclusions, custom read ports and explicit times
bypass sharing. Set-based category selection and bounded indexed spelling probes
preserve existing taxonomy, facets, exact/fuzzy ordering and visibility
(BE-054/BE-070).

## 16. Security requirements

BE-067's simulator requires explicit private enrollment plus the current
demo flag, owner/provider identity, selected product tenancy and unchanged saved
content. New or real accounts never qualify. Drift pauses automation; it must
not overwrite manual edits, publish pending geography or change contacts/Auth.

Security, tenant isolation, privacy and data integrity are product requirements.
Read [SECURITY.md](SECURITY.md) for vulnerability handling. Preserve at least these
boundaries; detailed negative cases live in their controlling specs/tests.

### Authentication and sessions

Managed authentication alone grants no application privilege. Resolve the immutable
provider identity to current application role/tenant, and recheck suspension,
capabilities and session freshness. No hard-coded fallback secret, public seeded
credential or client/provider-metadata role is authority. Rate-limit code requests,
verification, callbacks and onboarding without raw identity values in keys/logs.

Private account phone is not a sign-in factor and never belongs in session/public
catalog DTOs. Changing it affects only the authenticated account. Email/security
changes follow owner-only provider proofs; staff business access cannot bypass them.
Connected sign-out revokes relevant subscriptions; offline native logout clears
local access immediately but cannot promise synchronous server/push revocation.

### Tenant isolation

Every private read/write resolves current role and exact business or queue authority.
Validate referenced category, product, inquiry, media, support and shipment ownership.
Keep constraints/locks as defense in depth and test foreign/stale/revoked operations.
Legacy private histories preserve their original authorization. Public/draft/suspended
visibility is checked before content, metadata, cache/304 or user-visible success.

### Public inquiries

External drafts are convenience text, not a database/order authorization source.
Revalidate public products/options/status and bounded item/quantity/body limits;
never trust names or snapshots from local storage. AfricMade Inbox creates a bounded
first-party inquiry only for a currently eligible business and products. Owner reads
and changes require matching business, current permission and audit with the
successful change.

### Retired logistics routes

Former Delivery/Malikt APIs/pages remain not-found; old rows grant no current access.
A future provider/dispatch integration needs an accepted feature/architecture contract,
not a dormant adapter or an arbitrary external link.

### Media uploads

Verify actual JPEG/PNG/WebP signatures and decoded content, enforce byte/pixel bounds,
re-encode/sanitize through Sharp, strip metadata and use server-controlled filenames.
Extensions and browser accept attributes do not establish safety. Keep mutable uploads
outside build-time public source; preserve stable opaque media routes and fresh
public/private authorization, safe content types and `nosniff`. Bound remote reads
and deadlines; object migration remains hash-verified/copy-only unless separately
reviewed. Neither public image optimization nor UI bypass proves CDN-wide revocation
of bytes that were previously public.

### Public status

Only currently active public pages/products enter their public projections. Drafts
require authenticated preview; suspended businesses cannot render as ordinary public
showrooms. Direct hidden/empty active share links and indexability remain separate
from private access. Validate report targets and store reports privately; browsing
exclusion does not make an otherwise public business confidential.

### Privacy and operations

Public contacts are explicitly published business values, never private account,
onboarding or notification fallbacks. An explicitly empty published contact object
stays empty. Derive demo contact approval per method on the server; no copied client
flag, random phone or private alias may authorize an external launch.

Tracking uses distinct six-digit/ten-minute/one-use email challenges, five atomic
attempts, bounded resend/rate limits and separate seven-day opaque recipient sessions.
Staff never handle the recipient's code. Account/chat credentials cannot substitute;
fresh recipient/shipment authority precedes every detail/list/304, including revocation.
Keep codes, token proofs, message bodies and private contacts out of URLs/logs/builds.

Trusted Server Action/mutation origins come from the existing exact-origin policy,
not wildcards, forwarded-host claims or lookalikes. Local dev-resource hostnames do
not authorize additional mutation origins. Preserve HTTPS/security headers and
safe serialized merchant text. Dependency/security checks do not justify exposing
credentials or removing the current privacy/terms/deletion paths.

Prohibited imagery, adult/age-restricted goods including alcohol/tobacco/vaping,
weapons/recreational drugs/gambling and abuse are handled under the catalog policy
and scoped reports/moderation. Ordinary tools are not automatically weapons.
No keyword rule or prior publication proves universal screening of seller media.

## 17. Data, migrations, and deployment boundary

DEP-054's private schema83 retains full-catalog bindings and starts demo writes disabled. Only a paused worker
admits exact reviewed enrollment requests through current authority/version
checks; it never enables itself or infers accounts from their names. The separate
worker bounds execution, daily writes and stored-data growth, and supports an
operator pause. Merchant/publication/inquiry history remains immutable; only
private operational run evidence has seven-day retention. Hosted evidence and
recovery boundaries belong in traceability and the operating inventory.

PostgreSQL and managed-provider records are durable authority. Use additive,
versioned migrations with ordered ledger checks and transaction/tenant/history
invariants. Keep linked Supabase database commands sequential. Demo-only data is
not permission for unbounded deletion, cross-tenant writes or credential changes.
Back up the exact target, qualify recovery and preserve protected before/after
fingerprints for approved migration/data operations. SQL recovery does not by itself
restore managed Auth, Storage or provider credentials.

Hosted Auth changes use DEP-029's exact plan/apply, recoverable backup, target and
current approval checks. Never use `supabase config push` or broad/raw fallback when
a guard refuses. Credential/provider/signing changes need their own existing explicit
authorization and recoverable source; do not copy local secrets into Production.
Unexpected/ambiguous hosted outcomes stop subsequent writes until the existing
incident/recovery contract is satisfied. No automatic restore, retry or guessed
credential replacement follows a timeout. Repository guards do not sandbox an
administrator shell or provider permissions.

Ordinary web delivery uses the existing Netlify GitHub connection to protected
main under DEP-052. Successful main builds publish automatically; branch and PR
previews remain disabled until their backend is isolated. Database/Auth/SMTP and
Android operations retain separate guarded qualification. BE-065's metadata-only
security correction preserves customer rows and runtime server access; migration 81
source readiness accepts exact compatible 80/81 histories during rollout.

Web and native release inputs, archives, runtime targets and artifact identity must
match their admitted evidence. DEP-044/DEP-049 control build-tool exceptions,
signing, privacy, binary inspection, physical/device and Play stages. Web audit or
Expo-preview success does not admit a new native artifact. Source-tested, published,
provider-accepted, recipient-delivered and actually enrolled are distinct outcomes.

Transactional mail uses durable saved purpose/locale/snapshot, bounded leases/retries
and fresh eligibility. Local previews stay in Mailpit. Hosted Gmail SMTP or Resend
is explicitly selected; invalid Gmail configuration defers rather than silently
falling back. No email HTTP/SMTP operation belongs inside a SQL transaction.
Provider acceptance is not inbox delivery; an ambiguous SMTP timeout may duplicate
on retry, so do not claim exactly-once delivery. Preserve old queued envelopes and
compatibility identifiers during branding changes. Read DEP-043/DEP-048/DEP-049 and
ADR-0031 for provider activation and mail-boundary evidence.

## 18. Language and localization rules

English, Amharic, Afaan Oromo and Somali are active. Soomaali is available in the
web and mobile language menus. A saved Somali preference applies on return.
Tigrinya remains a retained catalog. Inactive choices fall back safely to English. Afar/Arabic/RTL are not implemented public options.
Do not delete retained catalogs or translate existing merchant/customer data.

Author the meaning naturally for local visitors instead of following English
sentence order. Explain product choices and the digital-showroom benefit simply;
translate interface labels, statuses, errors, accessible names and system message
framing. Preserve merchant names/descriptions, product brands/specifications,
option values, quantities, place/provider names, tracking codes and message bodies.
Country labels may use locale data with an honest fallback where unavailable.

Use the authoritative interface TSV and generated catalogs, selected-language
loading and server/client catalog boundary. Preserve URL, form, inquiry and
navigation state during a language change, and do not lose a pre-hydration choice.
Allow long Oromo text and appropriate script typography; the Latin AfricMade artwork
is constant. Automated completeness/layout coverage is not independent native-speaker
endorsement, translated user data or cross-language search. FE-049/FE-070 govern
copy; rollout evidence remains separate.
Compact filter labels, Featured schedule/status and public footer links follow
the same active-language contract; they must fit at narrow widths and enlarged
text without replacing meaning with icons or clipping actions.

## 19. UX and accessibility requirements

Brand resource checks prove full-symbol containment within launcher and system-
splash masks at every generated Android density. A mask preview or Expo browser
does not qualify the native launcher/cold-start experience: identify and inspect
the new binary, then exercise the installed result separately (FE-070/DEP-044).

Use responsive standard workspaces and focused tasks on desktop, phone web and
the native app. Keep selected/current navigation unambiguous, actions discoverable,
readable text wrapping and keyboard/large-text access. Controls keep their specified
minimum hit areas; public inquiry actions are at least 44px, and larger native tile/
handle targets retain their own contracts. Panels/dialogs fit the viewport, use one
usable scroll region, safe areas, focus containment/restoration and an accessible
close/back route. Avoid document overflow, clipped buttons and unnecessary vertical
chrome that steals map/chat space. Respect reduced motion. Business setup uses
a natural-height phone introduction and one Business details form heading. Missing
web pages and denied private previews retain noindex and show a localized return
to the public Market without disclosing private records (FE-038/FE-071/BE-070).
The Expo browser DOM exposes selected/checked/pressed states and slider ranges
explicitly as well as retaining native accessibility properties. Color sliders
support arrow keys and Home/End on the web. Named map surfaces have a valid region
role. Shared muted text meets AA against the warm surface. Queue filters wrap
with space between controls and visibly distinguish the current view; record
headers separate references, dates and actions. Assignment dropdowns retain 44px
touch height within the available width. A product search with no matches
offers clearing the search in the same business rather than claiming the catalog
has never had products.
Short Market decks and enlarged native text reuse the labeled mode selector
for card swaps. Reserve a measured lane for a nonempty inquiry action, keeping
map tools and product scrolling reachable; preserve the full canvas when empty.
When enlarged web controls leave very little room, the workspace scrolls to a
usable map; height and text changes restore the fitted view. Keep the language
selector inside the header and its touch target at least 44px.
About pairs its audience tabs and readable narrative with a small decorative
digital-showroom illustration. Native photo-picker launch failures retain the
current image and show translated retry/save-before-reopen guidance, never SDK
exceptions.

Solve confusion through page structure and interaction before adding more copy.
Use workspace → list → record → focused task hierarchy. Lists present summary
and navigation; mutation forms belong to the selected record/task. Secondary
operations are grouped and revealed when needed, rather than repeated on every
queue card. Section navigation preserves drafts, files, validation context and
bounded return destinations; navigation metadata never grants authority (FE-082).
Related tasks belong together; choices, progress, saved state and recovery should
be visible where they matter. Text names meaningful choices and communicates
privacy or consequences, but does not narrate obvious controls or compensate for
scattered navigation. Apply the same clarity standard across visitor, owner,
staff and admin journeys, with layouts adapted to web, phone web and Expo.

Planned S158 owner map placement must keep the chosen city visible, make exact
public disclosure clear, allow direct touch placement and provide keyboard
controls to zoom and place a pin at map center. Test the installed native map
event path separately from the web map-click path; no typed coordinate field is
the only way to choose a location.

The planned native product-action layout keeps 48dp controls, keyboard/safe-area
clearance and wrapping en/am/om/so labels in phone and landscape views (FE-056).

Keep useful same-resource content visible during refresh, focus return and safe
filter transitions with quiet local status. Initial/new-resource loading uses
layout-matched, inert skeletons inside the content region; known navigation and
headings remain usable. A new account/tenant/resource/environment/permission clears
or requalifies retained content immediately. Displayed old results cannot claim to
satisfy a newly requested filter or authorize stale actions. Stop busy state on
success/error/cancel/supersession; keep honest error/retry/empty/404 states. Save,
Send and upload feedback belongs to that action; no fake percentages or mandatory
delays. Announce one localized status and hide decorative silhouettes. FE-074 owns
this replacement for blanket page-loading bars.

Staff chat puts transcript/reply first with adjacent desktop management and an
explicit phone Details/Back view that retains the reply draft. Separate reply
priority from assignment/join/end/resolution state. Read receipts require actual
visible/focused incoming content, not a fetch or a synthetic successful response.
Business clients reach Support from their own workspace. The public market, showroom and product views open the same saved inquiry list. Keep group actions beside their seller and retain direct contact for an individual product or a general business question.

Product/Featured rows use actual available container width, resilient wrap and
full-width fallback for narrow/enlarged text, not stale measured percentages.
Descriptions/city/category/supply are visible as space permits; details remain
navigable. Category names and optional showroom grouping are readable selections,
not icons alone. Hidden-panel controls are inert and selection/scroll return is
preserved. Sponsor rotation, media and map interaction retain pause/accessibility
safeguards. FE-035/FE-053/FE-056/FE-065 and relevant task specs provide the details.

## 20. Product-data accuracy

BE-067's marked examples use predefined, unit-aware scenario facts and
ordered stages. Random independent values and fabricated customer transactions,
transport activity or certification claims are excluded.
S200's one-time copy operator updates only exact reviewed demo wording through
retained catalog and page publications under an explicit simulator pause, keeping
original product detail, contacts, stage progress and real tenants intact.

Do not invent product features, availability, models, prices, capacity or merchant
history. Preserve merchant-entered data; verify current recognizable product facts
against official manufacturer sources when authoring new factual examples. Demo
illustration, external sample video and honest no-photo states are not documentary
claims. Optional ETB price/unit/highlights provide inquiry context, never platform
checkout, verified stock or a guaranteed quote. Do not silently turn a real service
business into goods or apply demo corrections to unmarked tenants.

S197/FE-061/BE-049 replaces only reviewed poor, broken or unrelated demo
video examples after source and player review. It retains
photos, identity, contacts and original stories. A finite paused operation through
ordinary commands must preserve the BE-067 scenario progress and acknowledge only
the admitted media change; an unreviewed edit still pauses rather than being erased.
The owner's 2026-11-18 direction for the next correction is one relevant TikTok
or YouTube URL per public example showroom, reused in its story/process chapter
and every product. The existing published first-party MP4s remain the current
state until a new guarded correction is reviewed and applied; no further MP4
package is planned for this request. FE-061/BE-049 hold the acceptance and
rollback requirements.
The separate process chapter uses a finite guarded demo-only correction that
retains catalog history and leaves owner pages, products and scenario progress
unchanged. Matching first-party demo clips can play in that chapter.
For the two legacy public demos without enrollment, the finite paused private
queue uses ordinary product/page publication and leaves the scenario cohort
untouched. It binds their existing page author with current platform-admin
authority, admits only their exact reviewed media and never enrolls them.
Their legacy process video is replaced in the same guarded transaction and
retained in catalog history for exact inverse rollback. The composed showroom
plays an approved first-party process MP4 for the matching demo business.

## 21. Standard page operating workflow

1. The owner completes verified account/business setup or an individual invitation,
   receiving a populated private workspace and preview, not automatic public discovery.
2. They replace starter content, save valid identity/location/public contacts and
   add at least one eligible physical product. Optional categories organize a range;
   they are not required to create a showroom.
3. They edit one page/product/details task at a time, preview and use the current
   server readiness result. Missing requirements link to their actual task.
   S198's receipt-gated readiness guard preserves the first-publication hold
   if retained private starter wording is corrected: a tenant-scoped receipt
   tracks corrected fields until the owner edits them. The exact hosted
   correction remains separate and unadmitted.
4. First Publish needs no staff approval. It atomically validates current content
   and an eligible listed product, activates the draft business and applies the
   pending canonical location/category with publication history. Location Save
   currently applies a known public area or explicit storefront coordinates;
   planned S158 replaces manual coordinates with an exact-public map tap after
   city selection. Public discovery
   still requires active, non-excluded status and listed goods. Location edits
   retain their first-change/30-day cooldown and audited administrator exception;
   admin corrections advance the version fence so stale forms cannot revert pins.
5. Later live Save, private
   draft Save and explicit restore remain truthful, versioned commands; do not
   bypass readiness or suspension with an editor shortcut.
6. Authorized staff follow the same canonical business command boundaries under
   their current administrator grant. They never acquire private account authority.
7. Visitors browse, select and use a localized AfricMade Inbox inquiry or an
   approved external handoff. Support, transport requests and independent recipient
   tracking retain their own access and history, separate from business inquiries.

Details: FE-040/FE-048/FE-056/FE-072 and BE-032/BE-033/BE-039/BE-041/BE-060.

## 22. Testing and definition of done

BE-067/FE-079/DEP-054 require mixed-tenant PostgreSQL failure/race tests plus
ordinary write → stored publication → fresh public API → already-open web/native
screen evidence. Scenario/timer unit tests do not prove hosted delivery.

Use the task/spec/gate process in AGENTS.md, not release anecdotes in this file.
Test changed positive/negative criteria, tenant/role/privacy/race boundaries and
actual canonical outcomes; never weaken a check to get green. Follow
[the browser review guide](docs/operations/BROWSER-WORKFLOW-REVIEW.md) for affected
UI on actual Chrome desktop/phone and Expo. Install synthetic map tiles before
automated map navigation; public community tiles are not automated test traffic.
Do not fabricate successful application responses or claim screenshots/mocked
ports as end-to-end or provider evidence.

Focused UI evidence and a source-bound agent visual pass/fail decision precede
expensive gates except the contract's security/data-integrity/nonvisual emergency
cases. The supplied AfricMade logo was the owner's explicit design approval;
routine subsequent layout checks are agent-led. Run applicable
source-bound full check, release, acceptance and required CI; preserve first failures
and classify product/data/infrastructure before a bounded retry. Reuse evidence
only while its actual relevant inputs are unchanged. Finite static scans, synthetic
provider fixtures, Expo browser tests and OS focus emulation retain their limits.
Real Android keyboard/accessibility/push and Play delivery/enrollment need actual
independent evidence and current device availability/authorization.

DEP-053 provides an isolated native Android QA workflow. Its initial English
emulator smoke passes navigation, keyboard, Back, an already-open demo product
update, local inquiry submission and independent tenant/product persistence
verification. Sponsor QA scrolls an actual enabled card into view before
matching the admitted business; visible carousel controls alone do not prove
card visibility. Existing finite gesture/time bounds and native focus/Back
assertions remain mandatory. It uses a separate development app,
disposable local API/PostgreSQL data, synthetic map and actual Android controls/
screenshots. This test path never admits production signing, Auth/push or Play
release and does not substitute for physical-device evidence.

Status updates distinguish implemented, tested, visually approved, committed,
pushed, merged and deployed. Store sanitized outcome summaries in specs/traceability;
protected logs/data/screenshots belong only in authorized ignored task evidence.
Exact current release limits and remaining steps belong in DEP-049/checklist.

## 23. Packaging rules

Build source-review archives from an explicit manifest containing needed source,
lockfiles, migrations/setup, `.env.example`, public documentation and required static
assets. Exclude `.env`, credential files, customer/runtime uploads, databases,
backups, private keys and sensitive logs. Source archives exclude dependency/build
caches by default. Deployment bundles retain only their explicitly admitted runtime
files/dependencies; do not strip a needed dependency just because a source ZIP
normally excludes `node_modules`. Test archive integrity and privacy before use.
No archive, successful compilation or unverified old artifact grants deployment.

## 24. How to approach future work

Start with AGENTS.md, this brief, the active checklist and only the relevant spec/
code. Record material decisions before production changes and preserve every
compatible open request; only an explicit correction/cancellation supersedes it.
Use scoped agents when authorized, with clear file ownership and evidence handoffs.
Keep the source frozen during shared browser/gate work and do not edit another
stream's files. Use existing commands/ports before adding dependencies or frameworks.

For a requested overall setup review, use
[ENGINEERING-READINESS.md](docs/operations/ENGINEERING-READINESS.md) and DEP-002.
Measure actual friction, prioritize coherent improvements and defer nonblockers;
do not turn every small edit into an audit or promise an unattended daily agent.
Project skills route browser, release, engineering and
[GitHub integration work](docs/operations/GITHUB-WORKFLOW.md) without replacing
the contract or adding provider authority. For a product change, read the nearby
specs through [the traceability map](specs/TRACEABILITY.md) rather than every spec.
AGENTS.md carries the owner's standing authorization to finish routine scoped
development, qualified GitHub integration and normal web delivery without repeated
approval prompts; separately guarded consequential operations retain their controls.

### 24.1 Keep this product contract synchronized

Describe verified product reality and label planned behavior explicitly. When a
change alters a section, reconcile it after mapped evidence; keep detailed contracts
and tests in their controlling specs and exact release state in the active checklist.
Do not append raw test runs, operation hashes, old plans or chat transcripts here.
Preserve history in Git and existing release records, not a new archive copied from
this brief. Report meaningful limitations rather than stale “local candidate” prose
or an unsupported global rollout claim. This documentation consolidation changes no
product capability, authorization, data retention or approval rule.

## 25. Product north star

A business can present its identity and products without learning a site builder,
keep drafts private, and publish safely. Administrator-authorized staff can help
manage its showroom without taking over its account. Customers discover clear
choices, prepare a specific message and continue the conversation through the
business's channels. Business owners can ask AfricMade staff for help from their
private workspace. Protect that experience.
