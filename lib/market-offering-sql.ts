/** Used only with validated criteria. The expression is an internal SQL JSONB reference. */
export function marketOfferingPredicate(criteria: string): string {
  return `(${criteria}->>'availability' IS NULL OR product.availability=${criteria}->>'availability')
    AND (NOT COALESCE((${criteria}->>'priceListed')::boolean,FALSE) OR product.price_minor IS NOT NULL)
    AND (NOT COALESCE((${criteria}->>'capacityListed')::boolean,FALSE) OR NULLIF(btrim(product.capacity_summary),'') IS NOT NULL)
    AND (${criteria}->>'orderQuantity' IS NULL OR (
      product.supply_unit=${criteria}->>'supplyUnit'
      AND (${criteria}->>'orderQuantity')::integer BETWEEN product.minimum_order_quantity AND product.maximum_order_quantity
    ))`;
}
