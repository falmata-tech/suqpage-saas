export const SUPPLY_UNITS = [
  ['piece', 'Pieces'],
  ['kg', 'Kilograms'],
  ['g', 'Grams'],
  ['l', 'Liters'],
  ['ml', 'Milliliters'],
  ['dozen', 'Dozens'],
  ['case', 'Cases'],
  ['bag', 'Bags'],
  ['meter', 'Meters'],
] as const;

export type SupplyUnit = (typeof SUPPLY_UNITS)[number][0];
export type OrderTerms = {
  supplyUnit: SupplyUnit | null;
  minimumOrderQuantity: number | null;
  maximumOrderQuantity: number | null;
  priceQuantity: number | null;
};

export const MAX_SUPPLY_QUANTITY = 999_999_999;

export function isSupplyUnit(value: unknown): value is SupplyUnit {
  return SUPPLY_UNITS.some(([unit]) => unit === value);
}

export function supplyUnitLabel(unit: SupplyUnit): string {
  return SUPPLY_UNITS.find(([value]) => value === unit)![1];
}

export function parseSupplyQuantity(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const number = typeof value === 'string' && /^[0-9]+$/.test(value) ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isSafeInteger(number) || number < 1 || number > MAX_SUPPLY_QUANTITY) {
    throw new Error('Enter a positive whole quantity.');
  }
  return number;
}

/** A disclosed order range describes a single sale, never stock or production per period. */
export function parseOrderTerms(raw: unknown): OrderTerms {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)
    || Object.keys(raw).some(key => !['supplyUnit', 'minimumOrderQuantity', 'maximumOrderQuantity', 'priceQuantity'].includes(key))) {
    throw new Error('Check the optional order details.');
  }
  const input = raw as Record<string, unknown>;
  const unit = input.supplyUnit;
  const supplyUnit = unit === undefined || unit === null || unit === '' ? null : unit;
  if (supplyUnit !== null && !isSupplyUnit(supplyUnit)) throw new Error('Choose a valid quantity unit.');
  const minimumOrderQuantity = parseSupplyQuantity(input.minimumOrderQuantity);
  const maximumOrderQuantity = parseSupplyQuantity(input.maximumOrderQuantity);
  const priceQuantity = parseSupplyQuantity(input.priceQuantity);
  if (!supplyUnit && (minimumOrderQuantity || maximumOrderQuantity || priceQuantity)) throw new Error('Choose a quantity unit for these amounts.');
  if (minimumOrderQuantity && maximumOrderQuantity && minimumOrderQuantity > maximumOrderQuantity) {
    throw new Error('Maximum order must be at least the minimum order.');
  }
  return { supplyUnit, minimumOrderQuantity, maximumOrderQuantity, priceQuantity };
}

type StoredOrderTerms = {
  supply_unit?: SupplyUnit | null;
  minimum_order_quantity?: number | null;
  maximum_order_quantity?: number | null;
  price_quantity?: number | null;
};
export function storedOrderTerms(product?: StoredOrderTerms | null): OrderTerms {
  return {
    supplyUnit: product?.supply_unit ?? null,
    minimumOrderQuantity: product?.minimum_order_quantity ?? null,
    maximumOrderQuantity: product?.maximum_order_quantity ?? null,
    priceQuantity: product?.price_quantity ?? null,
  };
}

export function persistedOrderTerms({ supplyUnit, minimumOrderQuantity, maximumOrderQuantity, priceQuantity }: OrderTerms) {
  return [supplyUnit, minimumOrderQuantity, maximumOrderQuantity, priceQuantity] as const;
}

export function hasOrderTerms(terms: OrderTerms): boolean {
  return terms.supplyUnit !== null;
}
