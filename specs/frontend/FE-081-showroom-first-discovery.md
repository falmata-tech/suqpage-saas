---
id: FE-081
title: Showroom-first discovery and producer details
status: in_progress
related: [FE-005, FE-018, FE-053, FE-070, FE-071, FE-080, BE-069, DEP-049]
owners: [product, frontend]
last_updated: 2026-12-02
change_level: L3
---

# FE-081 — Showroom-first discovery

## Problem and scope

The homepage and search metadata lead with the buyer's task of exploring digital
showrooms for Africa's producers. Producers have a visible path to create a
showroom. About explains what each audience can do. Market still supports both
showroom and product search. Public showrooms lead with the producer's playable
cover and identity, followed by the catalog. Desktop keeps the catalog beside
one selected producer panel. Phones open on Products and make Story,
Verification and Contact available in the same section switcher. The layout
retains each producer's artwork, media and accent.

## Scenarios

```gherkin
Scenario: A buyer explores a showroom
  GIVEN a buyer opens a producer's showroom from Market
  WHEN they browse its story, business details and products
  THEN the showroom shows available producer facts and product supply information
  AND each product card offers an explicit details action and an eligible quick inquiry action
  AND product details preserve access to Story, Verification and Contact
  AND returning from product details preserves the relevant showroom context

Scenario: A buyer sees how verification appears on the map and showroom
  GIVEN the buyer sees a selected fictional example or a real producer
  WHEN they inspect the producer badges
  THEN an example badge explicitly identifies itself as an example
  AND each public check shows its own state for business location, business license and owner identity
  AND private documents and references never appear in the showroom
  AND real producers without current approval display Verification in progress

Scenario: A producer controls public facts and their effect on filters
  GIVEN an owner is editing their profile or a product
  WHEN they clear optional facts or keep them private
  THEN the published page omits those facts
  AND a buyer's explicit filter only matches a disclosed qualifying value
  AND the listing remains available in unfiltered browsing
```

## Test plan

Verify localized phone and desktop web, Expo preview and Android for the
changed showroom and map interactions. Check links, inquiry selections, media,
owner saves and public readback.

## Rollout

Use the protected web release workflow after the additive migrations. New native
distribution uses the signed release workflow.
