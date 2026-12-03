export const offeringKinds = [
  "standard_product",
  "service",
  "made_to_order",
  "manufacturing_capability",
  "production_supply",
] as const;

export const quantityModes = ["required", "optional"] as const;

export type OfferingKind = (typeof offeringKinds)[number];
export type QuantityMode = (typeof quantityModes)[number];

// Storage and historical snapshots retain every offering kind above. New or
// explicitly reclassified catalog entries are tangible products only.
export const activeProductKinds = ["standard_product", "made_to_order"] as const;
export type ActiveProductKind = (typeof activeProductKinds)[number];
export function isActiveProductKind(value: unknown): value is ActiveProductKind {
  return activeProductKinds.includes(value as ActiveProductKind);
}
export function isPublicProduct(product: { offering_kind?: unknown }): boolean {
  return offeringKinds.includes(product.offering_kind as OfferingKind) && product.offering_kind !== "service";
}

export const disclosedAvailability = ['available', 'limited', 'unavailable', 'coming_soon'] as const;
export type DisclosedAvailability = (typeof disclosedAvailability)[number];
export const disclosedAvailabilityLabels: Record<DisclosedAvailability, string> = {
  available: 'Available',
  limited: 'Limited availability',
  unavailable: 'Unavailable',
  coming_soon: 'Coming soon',
};
export type ProductAvailability = DisclosedAvailability | 'not_listed';

export function canInquireForAvailability(availability: string): boolean {
  return availability === 'available' || availability === 'limited' || availability === 'not_listed';
}

/** Merchant supply context, independent of verified inventory or transport. */
export function productSupplyLabel(kind: string, availability: string): string {
  if (availability === "not_listed") return "Ask about availability";
  if (availability === "coming_soon") return "Coming soon";
  if (availability === "unavailable") return kind === "made_to_order" ? "Not accepting orders" : "Unavailable";
  if (availability === "limited") return kind === "made_to_order" ? "Limited capacity" : "Limited availability";
  if (availability !== "available") return "Unavailable";
  if (kind === "standard_product") return "Ready to ship";
  if (kind === "made_to_order") return "Made to order";
  return isPublicProduct({ offering_kind: kind }) ? "Available" : "Unavailable";
}

export const offeringKindLabels: Record<OfferingKind, string> = {
  standard_product: "Standard product",
  service: "Service",
  made_to_order: "Made to order",
  manufacturing_capability: "Manufacturing capability",
  production_supply: "Production supply",
};

export const offeringKindDescriptions: Record<OfferingKind, string> = {
  standard_product: "A defined item a customer can request in a desired quantity.",
  service: "Work, expertise or assistance a customer can inquire about.",
  made_to_order: "A defined product made after specifications and quantity are agreed.",
  manufacturing_capability: "Something this business can repeatedly manufacture or fabricate.",
  production_supply: "A crop, material, ingredient, or production output supplied by cycle or batch.",
};

export function availabilityLabel(
  kind: OfferingKind,
  availability: ProductAvailability,
) {
  if (availability === "not_listed") return "Ask about availability";
  if (kind === "service") {
    return { available: "Accepting inquiries", limited: "Limited availability", unavailable: "Not currently available", coming_soon: "Coming soon" }[availability];
  }
  if (kind === "standard_product") {
    return {
      available: "Available",
      limited: "Limited availability",
      unavailable: "Unavailable",
      coming_soon: "Coming soon",
    }[availability];
  }
  if (kind === "production_supply") {
    return {
      available: "Available for inquiry",
      limited: "Seasonal or limited",
      unavailable: "Not currently available",
      coming_soon: "Upcoming supply",
    }[availability];
  }
  return {
    available: "Accepting inquiries",
    limited: "Limited capacity",
    unavailable: "Not accepting inquiries",
    coming_soon: "Planned capability",
  }[availability];
}

export function offeringNoun(kind: OfferingKind): "service" | "product" {
  return kind === "service" ? "service" : "product";
}

export function catalogOfferingLabel(_items: readonly { offering_kind: OfferingKind }[]): string {
  return "Products";
}

export function normalizeOfferingKind(value: unknown): OfferingKind {
  return offeringKinds.includes(value as OfferingKind)
    ? (value as OfferingKind)
    : "standard_product";
}

export function normalizeQuantityMode(_value: unknown): QuantityMode {
  // Retained "required" values remain readable but current behavior is optional.
  return "optional";
}
