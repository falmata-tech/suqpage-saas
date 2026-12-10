# Standalone example showroom geography

Local review batch, December 9, 2026. BE-022/FE-023 govern the fictional fixture
changes; map geometry and navigation remain unchanged. Production is untouched.

| Existing showroom | New city | Region |
| --- | --- | --- |
| Muna Botanical Studio | Asosa | Benishangul Gumuz |
| Liya Soap Kitchen | Gode | Somali |
| Sena Home Textiles | Dessie | Amhara |
| Sora Workwear Studio | Semera | Afar |
| Biftu Leather Goods | Jijiga | Somali |
| Netsa Care Goods Workshop | Mek’elē | Tigray |

These six location-neutral Addis examples retain names, handles, media, offerings,
accounts and verification decisions. Their fixture content contains no Addis or
Finfinne reference. Each destination uses its committed Ethiopian place anchor
with matching city, zone, region and country. Dense clusters and the intentional
same-address examples remain. The fresh portfolio also uses these assignments.

The local existing-data correction retained private before-images, verified
`is_demo=1` and reviewed area proposals, rehearsed a complete rollback, then
updated discovery and owner location in one transaction. Final independent
readback verifies names/IDs, city/region/zone, place IDs/anchors, coordinates and
reviewed proposal versions. All other business discovery/owner location rows
retain the exact before-image hash. There was no reset or hosted data write.

## Verified outcomes

- Five focused geography contracts pass: catalog integrity and neutral copy,
  six standalone showrooms at normalized regional zoom 7, complete ID conservation
  through zoom/return, horizontal and vertical fractional-zoom thresholds, and
  singleton-to-dense-circle collision behavior.
- Existing map group suite passes: 35 focused clustering contracts and 41 reported
  test entries. Both 256px web and normalized 512dp native worlds use equivalent
  screen-space zoom. Named-shop frames use the existing 102×106px safety envelope;
  circle/shop comparisons retain their respective sizes. No new minimum zoom,
  forced-singleton exception, cluster-radius change or artificial separation.
- Portfolio validation passes for 66 authored briefs and 264 offerings. The
  disposable PostgreSQL fixture passes all 66 demo stories, area locations, owner
  accounts, inquiry items, Support history and insights. Its previous minimum
  twenty distinct Addis positions is reconciled to fourteen after the six
  deliberate moves, with additional city and six-town assertions.
- Actual web API readback verifies all six new-city matches and old Addis-filter
  exclusions. The actual mobile API also returns each moved showroom under its
  new-city filter.
- Actual Chrome desktop (1440) and phone (390) journeys exercise map zoom 6/7,
  search, selection, preview, unchanged showroom link, correct Asosa location,
  Back, retained search and reload. No page errors or document overflow.
- Actual Expo preview at 390 exercises search, geographic pan to Asosa, marker,
  settled preview, showroom and Back with retained query. The settled card and
  showroom screenshots were inspected. Representative desktop/phone maps and
  showroom screenshots were inspected. Agent visual decision: **pass**.
- Types and 244 spec/ADR/traceability validations pass. Private source hashes,
  screenshots, API receipts, before-images and test logs remain under
  `.local/demo-map-spread/`.

Earlier browser probes assumed search had committed, expected an offscreen town
without panning, or used the web button text on Expo. Corrected checks wait for
real responses, use geographic pan and the actual Expo control. A preview capture
caught its entrance animation; final visual review uses the settled card. The
initial private correction script stopped before execution on a module-wrapper
error; rehearsal/apply/readback subsequently passed. No product clustering defect
was reproduced, and these harness failures remain retained privately.

## Review and later release

The initial wide web overview is zoom 5 and legitimately aggregates much of
Ethiopia. At zoom 6 Gode separates; at regional zoom 7 all six are standalone
alongside dense groups (some require panning into view). At smaller scales their
actual on-screen footprints collide, so they join zoomable counts again. This
is ordinary geographic zoom behavior, not an always-visible marker promise.

Automated Chrome/Expo reviews used only synthetic tiles, with no uncontrolled
public tile requests. Tile-provider availability remains the agreed separate
concern. No native layout or OS behavior changed, so no emulator or Android build
was needed; this is not new installed-Android evidence.

Keep this branch local for owner review. On later release admission, qualify the
combined batch once and prepare an exact hosted demo-only correction with fresh
inventory, before-images, drift checks and readback. Deployment alone does not
rewrite existing database locations. The installed mobile app consumes the same
public locations and does not need a new binary solely for these data moves.
