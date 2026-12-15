# AfricMade saved Google Play listing review

## December 15 SEO/search submission

The English full description and discovery screenshot now match shared
Showrooms/Products search and current labels. All five genuine phone frames
are saved in the intended order; the four unchanged images reuse version 9
asset identities after provider deduplication. The matching title, short copy,
icon and banner remain appropriate. These two listing changes were submitted
with closed Alpha 10; Console reports Changes in review, with Google quick
checks/approval pending. Internal 10 is available. Both tracks retain the same
selected twelve-member AfricMade list. See
[the current receipt](../../specs/deployment/DEP-044-google-play-testing-rollout.md#december-15-seosearch-release--android-version-10).

## Historical admitted delivery readback — December 9, 2026

The owner admitted the combined release. The expanded English description, new
banner and five genuine version-7-compatible native screenshots are saved and
independently verified: all seven selected images decode pixel-identically to
the admitted originals, and saved text/order match. The Console now shows
all three listing changes published (full description, Phone screenshots,
Feature graphic). Google quick checks and review completed, and a fresh provider
reload independently confirms the default listing is Live with no draft changes.
The exact English fields/order and all seven image identities match the prior
pixel-verified assets. No Google review remains pending.
Internal and closed Alpha independently remain version 7, available to testers,
with the same selected AfricMade Closed Test list of 12. No membership or public
track changes occurred. The public support email is already published.

The records below describe the initial audit and preparation, not the latest
provider state. `listing-draft.json` records that earlier draft-write snapshot;
its providerWrites count is not a cumulative production operation counter.

## Initial audit and preparation

Verified December 9, 2026 in the existing MarketVision account, developer
`5256539403314542898`, app `4973191750628656067`, package `com.africmade.app`.
The initial audit was read-only. The subsequent owner-requested branding batch
published the corrected public support email and saved an expanded English
description as a draft. No assets were uploaded or review submitted; no build
was triggered. See [the branding batch](africmade/NARRATIVE-REFRESH.md). Closed Alpha version **7** is now independently
confirmed **Available to selected testers**, released December 7.

## What matches

At the initial audit, the default English title, short description and full
description matched the then-current draft: AfricMade (9 characters), short text (67/80), full
text (694/4000). The description leads with digital showrooms and explains
account-free discovery/inquiries, stories, optional prices/availability/capacity/
quantities, inquiry lists and producer accounts. No checkout or purchase guarantee
is claimed. It was suitable for version 7; the subsequent fuller description is saved as an
unpublished draft and is now the local listing source.

The saved 512×512 icon exactly matches the approved local Play icon, SHA-256
`496ee620cd15c28b7dfca2711384df9c1fdf614f5f5d40764111f3d2572ae3f8`.
Website is `https://africmade.com`; Shopping remains consistent with discovery of
producer goods. Only English is configured as a listing language. Additional
localized listing copy remains a draft, separate from supported app languages.
Optional promo video is empty; no new video or localization is required by this audit.

## Corrections needed in the next store batch

| Saved item | Finding | Required correction |
| --- | --- | --- |
| Market screenshot | Old “Discover African farmers…” headline and earlier product cards, without the current quick-add layout | Capture the current native screen and showroom narrative |
| About screenshot | Old opening text, For sellers/For buyers ordering and “Create your page” CTA | Replace with the current buyers/producers screen or prioritize a real showroom |
| Product screenshot | Earlier product presentation, without the current View showroom action and newer unit-price presentation | Capture current product detail with authentic example values |
| Featured screenshot | Still depicts a supported section, but belongs to the older capture set and past schedule | Refresh as part of a consistent current-native set; don't present a past event as current |
| Screenshot order | Market → About → product → Featured; no digital showroom or inquiry-list view | Use the showroom-first order in `africmade/marketing-en-US.md` |
| Feature banner | Saved banner says “Discover African farmers, manufacturers and artisans.” | Keep the current brand and replace the line with “Explore Africa’s digital showrooms.” |
| Public support address | Initially `marketvision.tech@gmail.com`; corrected under the subsequent owner instruction | `africmade.support@gmail.com` is published and independently verified on a fresh settings page; developer sign-in is unchanged |

The four saved phone images are 1080×1920 PNGs and within the Console's displayed
file limits, but their decoded pixels exactly match the retained version 4
captures under the `6162b6f` artifact record. They were not refreshed for version
7. The differences above were compared with inspected native QA images from
final review head `2ef0b027` (runtime inputs identical to the version 7 production
artifact). QA screenshots are comparison evidence, not automatically approved
production listing replacements. The provider's banner also differs from the
locally drafted banner; don't mistake the local file for the saved graphic.

## Prepared locally and remaining work

Local campaign copy, a newly rendered banner and five unedited native review
candidates now follow the showroom-first narrative. Their source-bound manifest
requires final upload qualification under DEP-044; no screenshots were uploaded.
The handoff and listing metadata no longer claim this is an unuploaded version 4
draft. Eight focused branding/listing contracts pass; limits and source asset
integrity remain checked. Private provider snapshots, downloaded assets and pixel
comparisons are retained under `.local/play-listing-current-review/`.

Before the next authorized store submission: use the existing admitted version 7
artifact to capture clean, settled native screens without private data; qualify
source/hash provenance and sample labels; prepare the banner; review the ordered
set; save the remaining graphic changes; independently reload and
verify the served assets/text and submit that single listing batch. A new AAB or
EAS cloud build is unnecessary solely for these store changes. No emulator was
needed to identify the mismatch because qualified native comparison evidence
already existed. Keep this correction separate from Gmail SMTP configuration.
