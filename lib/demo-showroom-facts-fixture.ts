import { DEMO_MARKET_ASSIGNMENTS } from './demo-market-assignments';
import type { SupplyUnit } from './offering-terms';

const capacityByIndustry: Record<string, string> = {
  'agriculture-growers': 'Harvests and packing are planned each week. Regular orders are scheduled against the next confirmed batch.',
  'beauty-wellness': 'The workshop can finish about 120 retail units per batch. Repeat orders are staggered to allow time for preparation and packing.',
  'electronics': 'The assembly bench can test and pack about 30 units per week. Custom sets start with a sample before the full run.',
  'fashion-textiles': 'The workshop finishes about 48 pieces per week. Branded runs have a separate cutting and finishing schedule.',
  'food-farming': 'The packing team handles up to 60 retail packs in a run. Seasonal ingredients can change the volume between batches.',
  'home-living': 'The workshop schedules two finishing runs a week. Large pieces are planned in small lots around the available workbench space.',
  'machinery-tools': 'The fabrication team schedules two equipment builds or a run of about 40 small components in a typical week.',
};

const capacityByShowroom: Record<string, string> = {
  'selam-weave': 'Two weaving teams finish about 24 shawls or wraps per week. Larger fabric and matching color runs are scheduled with the workshop.',
  'blue-nile-apiary': 'The team fills about 40 retail jars per packing run during harvest. Cut comb and beeswax are packed in separate, smaller batches.',
  'green-terrace-farm': 'The farm packs up to 60 mixed produce crates per week during harvest, with each packing list based on the week’s available crops.',
  'rift-valley-mill': 'The mill handles about 600 kg of flour in a typical week. Wholesale orders are scheduled by grain and milling day.',
  'entoto-ceramics': 'A kiln load holds about 36 small tableware pieces. Glazing and firing slots are confirmed before larger orders start.',
  'demo-dara-clay-works': 'A kiln load holds about 40 small fired pieces. Custom café orders are spread across glazing and firing slots.',
  'demo-wabi-bottled-water': 'The line can seal and label about 80 cases per packing day. Event labels are arranged ahead of the run.',
  'demo-suqpage-play-review': 'The workshop prepares two small assembly runs each week and confirms order dates before reserving stock.',
};

const assignments = new Map<string, { industry: string; category: string }>();
const showroomIndustries = new Map<string, string>();
for (const [handle, industry, category, products] of DEMO_MARKET_ASSIGNMENTS) {
  if (!showroomIndustries.has(handle)) showroomIndustries.set(handle, industry);
  for (const name of products) assignments.set(`${handle}\n${name}`, { industry, category });
}

export function exampleShowroomFacts(handle: string) {
  const industry = showroomIndustries.get(handle) ?? '';
  const productionCapacity = capacityByShowroom[handle] ?? capacityByIndustry[industry];
  if (!productionCapacity) throw new Error(`Unreviewed example showroom: ${handle}`);
  return {
    productionCapacity,
    publicLicense: `AFRICMADE-EXAMPLE-${handle.replace(/^demo-/, '').toUpperCase()}`,
    showEstimatedVisits: true,
  };
}

type FixtureOffering = {
  name: string;
  kind: string;
  quantityUnit: string;
  priceMinor: number | null;
  capacitySummary?: string;
};

type Range = { unit: SupplyUnit; minimum: number; maximum: number; unitLabel: string };
function supplyRange(handle: string, item: FixtureOffering): Range {
  const category = assignments.get(`${handle}\n${item.name}`)?.category ?? '';
  const existing = item.quantityUnit.trim().toLowerCase();
  const source = `${item.name} ${category}`.toLowerCase();
  const customized = item.kind === 'made_to_order' || /\b(custom|bespoke|private.label)\b/.test(source);

  if (/^(kg|kilograms?)$/.test(existing) || (!existing && /\b(flour|grain|feed blend|roasted barley|rebar)\b/.test(source)))
    return {unit:'kg', minimum:5, maximum:150, unitLabel:'kg'};
  if (/^(dozens?)$/.test(existing) || (!existing && /\beggs?\b/.test(source)))
    return {unit:'dozen', minimum:2, maximum:12, unitLabel:'dozen'};
  if (/^(cases?)$/.test(existing) || (!existing && /\b(water cases|water supply)\b/.test(source)))
    return {unit:'case', minimum:4, maximum:36, unitLabel:'cases'};
  if (/^(metres?|meters?|m)$/.test(existing))
    return {unit:'meter', minimum:5, maximum:60, unitLabel:'meters'};
  if (/^(litres?|liters?|l)$/.test(existing))
    return {unit:'l', minimum:2, maximum:30, unitLabel:'liters'};
  if (/^(bags?|sacks?)$/.test(existing) && /\b(feed|flour|grain|coffee|seed)\b/.test(source))
    return {unit:'bag', minimum:2, maximum:24, unitLabel:'bags'};
  if (/\b(cabinet|furniture|lathe|motor|mixer|hopper|bench|worktop|equipment frame)\b/.test(source))
    return {unit:'piece', minimum:1, maximum:customized ? 6 : 12, unitLabel:'pieces'};
  if (handle === 'blue-nile-apiary')
    return {unit:'piece', minimum:2, maximum:36, unitLabel:'retail units'};
  if (/\b(soap|balm|oil|honey|jars?|packs?|sauce|flour|boutique|garments?|candles?)\b/.test(source))
    return {unit:'piece', minimum:6, maximum:72, unitLabel:'retail units'};
  return {unit:'piece', minimum:customized ? 2 : 4, maximum:customized ? 24 : 48, unitLabel:'pieces'};
}

export function exampleOrderFacts(handle: string, item: FixtureOffering) {
  const range = supplyRange(handle, item);
  return {
    supplyUnit: range.unit,
    minimumOrderQuantity: range.minimum,
    maximumOrderQuantity: range.maximum,
    priceQuantity: item.priceMinor === null ? null : 1,
    capacitySummary: item.capacitySummary?.trim() || `Up to ${range.maximum} ${range.unitLabel} in a prepared order.`,
  };
}
