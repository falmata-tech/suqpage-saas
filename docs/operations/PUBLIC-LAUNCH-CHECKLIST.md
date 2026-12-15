# Public launch checklist

Reviewed December 15, 2026 against production `463de947` (PR #157). This is
an action list with evidence; checked indexing outcomes below come from Google
Search Console, not from sitemap validity alone. Check an item only after its stated outcome is
observed. FE-071 owns indexing eligibility, FE-053 owns mobile routing and
DEP-042/DEP-049 own signed Android association.

## Search visibility before promotion

- [x] Fetch robots.txt and the sitemap as an anonymous crawler. Both return 200
  from africmade.com with the expected text/XML content types.
- [x] Confirm the sitemap identifies its working child `/sitemaps/0`.
  The live child contains six public platform URLs.
- [x] Confirm homepage, About, Featured, directory, Privacy and Terms have their
  own canonical URLs. Homepage HTML includes ordinary crawlable links.
- [x] Follow a current example product URL. Its initial HTML includes the product
  name, product-specific canonical and `noindex`. Discovery referral parameters
  are absent from its canonical.
- [x] Confirm missing showroom URLs respond 404 and noindex. An invalid directory
  cursor renders a noindex not-found segment. Next streaming can retain HTTP 200
  for that directory segment.
- [x] Inspect existing sitemap queries and structured data. Discovery-approved,
  active real producers with published products qualify. Fictional examples,
  drafts and private records are excluded. JSON-LD escaping has focused coverage.
- [x] Verify the africmade.com property in Google Search Console. Confirm the
  owner or authorized account has access, submit `/sitemap.xml`, and retain the
  provider's accepted status. The authorized MarketVision account has access;
  Google read `/sitemap.xml` on December 15 and reports Success.
- [ ] Use URL Inspection for homepage, About and one eligible real showroom and
  product after publication. Record crawl, selected canonical and indexing status.
  December 15 inspection reports homepage and About indexed. Requests to recrawl
  both updated pages were accepted. Eligible real showroom/product inspection
  awaits a real public producer; fictional examples remain intentionally excluded.
- [x] Confirm a newly approved real producer appears in the directory and sitemap
  after publication, and disappears after suspension/exclusion. Exercise the
  positive case on an isolated fixture before a real producer publishes.
  `scripts/test-public-seo-postgres.ts` passes the real database transitions.
- [ ] Check indexing reports after launch and resolve unexpected exclusions,
  server failures or duplicate canonicals. A valid sitemap cannot guarantee ranking.

## Account and private-page safeguards

- [x] Add explicit noindex response headers for login, signup, account dashboard,
  invitations, previews, Auth, completion, blocked-business and offline routes.
  Add login/signup metadata protection. These changes are deployed in `463de947`.
- [x] Verify those directives in deployed HTTP responses after release. Preserve
  public media crawl access and the public pages' indexing eligibility. Live
  login/setup responses reject indexing; homepage, About and directory remain indexable.
- [ ] Confirm no private file, message, recipient, verification document or draft
  appears in sitemap output, sharing metadata or public structured data after
  each change to publication permissions. Existing FE-071 tests cover this boundary.

## Shared showroom and product search

- [x] Use Showrooms / Products labels with the existing translations.
- [x] Match business identity/story/location and published product text in both
  views. Require one offering to satisfy text and supply filters together.
- [x] Retain indexed, bounded typo candidates and public eligibility. Exclude
  private/draft/service data and require approved locations for mapped results.
- [ ] Verify all criteria transfer in both directions in actual web and native
  use, including empty results, stale replies, pagination and return navigation.

## Mobile links and sharing

- [x] Fetch the live HTTPS association file. Google's Digital Asset Links verifier
  returns `linked: true` for the configured AfricMade package/signing fingerprint.
- [x] Verify showroom, published-product, Market, Featured, About and producer
  account destinations in the existing native routing tests on cold/warm intents.
- [x] Repair ordinary shared Market links so country, city, availability, price,
  supply quantity and made-to-order filters survive. Reject invalid/duplicate
  filters consistently with web. These changes are deployed in `463de947`.
- [x] Replace the stale tracking test with the current retired-route recovery
  contract. Denied domains, malformed handles and private Auth paths remain tested.
- [ ] Install the next Play-delivered build and inspect OS domain verification.
  Tap showroom, product, filtered search, Featured and sign-in links from another
  app with AfricMade stopped and already open. Check Back and signed-out behavior.
  The public association check alone does not prove every installed device's state.
- [ ] Check changed/deleted product links, renamed handles and unavailable
  showrooms recover with a useful return action while preserving the inquiry list.
- [ ] Check app-absent and user-disabled supported-link behavior in the browser.
  Android settings and the source browser influence whether a tap enters the app.
- [x] Confirm legal pages, the `/showrooms` web directory and `/android` install
  page are useful browser destinations. They currently have web-specific content
  and are outside the app's claimed native routes.
- [ ] Check WhatsApp/Telegram sharing previews, title, image crop and product link
  on the deployed batch. Existing metadata is present in the server HTML.

## Performance and reliability before a larger campaign

- [ ] Resolve the known local four-connection pool timeout with 100 simultaneous
  signup transactions before claiming that burst is supported. A paced mixed run
  completed 100 signups at concurrency five alongside 100 visitor searches.
- [ ] Investigate the 500-business/10,000-product benchmark. Current and previous
  production revisions both missed the existing 2.5-second legacy-search target
  on this host. This batch's full local check also timed out while inserting the
  10,000-product fixture, before timing assertions. Keep the thresholds and
  measure an isolated representative stack.
- [ ] Measure hosted cold and warm search, page response times, p95 errors and
  signup capacity under an explicitly admitted load test. This audit made bounded
  ordinary GET requests. It does not qualify hosted concurrent traffic.
- [ ] Capture mobile LCP, INP and CLS for homepage, showroom and product in a
  production build under slow-network/CPU conditions. Record public media sizes,
  cache behavior and video/map loading separately. No Core Web Vitals result is
  claimed by this review.
- [ ] Verify image/video failure recovery and deferred third-party playback.
  The previous release's finite TikTok check showed unavailable playback/retry.
- [ ] Exercise offline, expired session, denied permission and retry paths. Check
  that uncertain submits can be retried without duplicating inquiries or accounts.

## Language, content and operations

- [ ] Plan stable authored locale URLs and reciprocal canonical/hreflang together
  if localized search entry is needed. Current cookie-selected languages share
  URLs, so English is the default crawler entry. Avoid generating duplicate thin
  pages or translating producer claims without their authorship.
- [ ] Review important Amharic, Afaan Oromo and Somali public copy in context
  with qualified speakers. Automated catalog parity cannot verify natural language.
- [ ] Review each real producer's name, concise story, category, public city,
  useful product details and sharing image during publication. Optional fields
  stay optional. Published claims and verification badges require factual support.
- [ ] Confirm alert delivery, abuse/rate limits, support ownership and error
  monitoring for the expected launch traffic. Use authorized test recipients.
- [ ] Confirm restore evidence, rollback target and provider ownership before a
  campaign. Follow the existing runbooks and retain their actual results.
- [ ] Freeze the admitted SEO/search batch, run its required gates, deploy once and read back
  live headers/links. Publish the matching Android build to the admitted test tracks.

## Metadata navigation qualification

- [x] Restore the About buyer section's ordinary link to the directory. The
  desktop and phone Chrome journey loads the directory with its own canonical.
- [ ] Recheck early client navigation when upgrading Next.js. Version 16.4.6
  reproduced upstream issue 101842, leaving an old canonical beside the current
  one after an early SPA transition. Fresh crawler document reads have one
  correct canonical. The directory uses document navigation to avoid that case.
  [Upstream issue](https://github.com/vercel/next.js/issues/101842).

## Evidence and references

The local repairs have focused coverage in `scripts/test-mobile-app-links.ts`
and `scripts/test-public-seo.ts`. Live GET receipts and Google's association
response are retained under ignored `.local/seo-launch-audit`. No separate
person or agent reviewed this pass. SEO and URL parsing coverage does not imply
new signed-Android, hosted-capacity, or search-engine indexing evidence.

Google's crawler guidance requires resolvable HTML links and consistent canonical
signals. Android association and installed OS verification are separate checks.
[Google crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable),
[Google canonical URLs](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls),
[Android App Links verification](https://developer.android.com/training/app-links/verify-applinks).
