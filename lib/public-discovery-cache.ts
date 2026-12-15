import {hasMarketCriteria,marketOfferingFilters,normalizeMarketSearch,type MarketScope,type MarketSearch} from './market-search';
import {coalescePublicDiscovery,coalescePublicDiscoveryRead} from './public-discovery-flight';
import {runtimeAll} from './runtime-sql';
import { discoveryCategoryKey, discoveryPlaceKey } from "./discovery-contract";
import { getFeaturedProgramCacheVersion } from "./featured-program-settings";
import { unstable_cache } from "next/cache";
import { ownerPageEditorEnabled } from "./owner-page-runtime";
import { runtimeCurrentPageCovers } from "./owner-page-publication-runtime";
import { withProducerMapStatus } from './producer-verification-postgres';
import {
  getFeaturedShowroomsView,
  getMarketplaceDiscoveryView,
  getSponsoredShowrooms,
  type FeaturedShowroomsView,
  type MarketplaceDiscoveryView,
  type SponsorPlacement,
} from "./discovery";

const PUBLIC_DISCOVERY_REVALIDATE_SECONDS = 20;

const cachedMarketplace = unstable_cache(
  async (industry: string, place: string, page: string, type: string, _scheduleVersion: string): Promise<MarketplaceDiscoveryView> => getMarketplaceDiscoveryView({ industry, place, page, type }),
  ["public-marketplace-v11-products", String(ownerPageEditorEnabled())],
  { revalidate: PUBLIC_DISCOVERY_REVALIDATE_SECONDS, tags: ["public-marketplace"] },
);

const cachedFeatured = unstable_cache(
  async (featuredDay: string, hideExamples:boolean, _scheduleVersion: string): Promise<FeaturedShowroomsView> => getFeaturedShowroomsView({ featuredDay, hideExamples }),
  ["public-featured-v6-products", String(ownerPageEditorEnabled())],
  { revalidate: PUBLIC_DISCOVERY_REVALIDATE_SECONDS, tags: ["public-featured"] },
);

const cachedSponsors = unstable_cache(
  async (hideExamples:boolean): Promise<SponsorPlacement[]> => getSponsoredShowrooms({hideExamples}),
  ["public-sponsors-v3-products"],
  { revalidate: PUBLIC_DISCOVERY_REVALIDATE_SECONDS, tags: ["public-sponsors"] },
);

export async function getPublicMarketplaceView(input: { industry?: string | readonly string[]; q?: string; place?: string | readonly string[]; page?: string; type?: string }) {
  const query = (input.q || "").trim();
  // Public results are offerings; businesses remain in the map projection.
  // Normalize legacy type URLs before SQL counting and pagination.
  input = { ...input, industry: discoveryCategoryKey(input.industry), type: "products", place: discoveryPlaceKey(input.place) };
  const view = await withProducerMapStatus(await (query ? getMarketplaceDiscoveryView(input) : cachedMarketplace(discoveryCategoryKey(input.industry), discoveryPlaceKey(input.place), input.page || "1", input.type || "all", await getFeaturedProgramCacheVersion())));
  if (query || !ownerPageEditorEnabled()) return view;
  const covers = await runtimeCurrentPageCovers(view.showrooms.map((showroom) => showroom.id));
  return { ...view, showrooms: view.showrooms.map((showroom) => ({ ...showroom, heroImagePath: covers.get(showroom.id) || "" })), searchBusinesses: view.searchBusinesses.map((showroom) => ({ ...showroom, heroImagePath: covers.get(showroom.id) || "" })) };
}

export async function getPublicFeaturedView(featuredDay?: string, hideExamples = false) {
  const weekday = Number.parseInt(featuredDay ?? '', 10);
  const day = weekday >= 0 && weekday <= 6 ? String(weekday) : '';
  const view = await cachedFeatured(day, hideExamples, await getFeaturedProgramCacheVersion());
  if (!ownerPageEditorEnabled()) return view;
  const covers = await runtimeCurrentPageCovers(view.featured.booths.flatMap((booth) => booth.revealed ? [booth.showroom.id] : []));
  return { ...view, featured: { ...view.featured, booths: view.featured.booths.map((booth) => booth.revealed
    ? { ...booth, showroom: { ...booth.showroom, heroImagePath: covers.get(booth.showroom.id) || "" } } : booth) } };
}

export async function getPublicSponsors(hideExamples = false) {
  return cachedSponsors(hideExamples);
}

// This port is installed only after the public-only admission checks below.
// SQL plus every bound value form the key; filters and scopes cannot collide.
async function publicDiscoveryAll<T>(sql:string,values:Array<string|number>=[]):Promise<T[]> {
 return coalescePublicDiscoveryRead(JSON.stringify([sql,values]),()=>runtimeAll<T>(sql,values));
}
const publicDiscoveryReads = {
 productPageBatchSize:60,
 all:publicDiscoveryAll,
 async get<T>(sql:string,values:Array<string|number>=[]):Promise<T|undefined> {
  return (await publicDiscoveryAll<T>(sql,values))[0];
 },
};

// Two scopes for each visibility state. Arbitrary searches, later pages and
// personal exclusions never populate the shared application cache.
const cachedIndependentBrowse = unstable_cache(
 async (scope:MarketScope,hideExamples:boolean) => getMarketplaceDiscoveryView({scope,hideExamples,readPort:publicDiscoveryReads}),
 ['independent-browse-products-v4',String(ownerPageEditorEnabled())],
 {revalidate:PUBLIC_DISCOVERY_REVALIDATE_SECONDS,tags:['public-marketplace']},
);
export async function getCachedIndependentMarketplace(options:Parameters<typeof getMarketplaceDiscoveryView>[0]) {
 const scope=options?.scope;
 if(!scope)return getMarketplaceDiscoveryView(options);
 const search=normalizeMarketSearch({...options,category:options.industry});
 if(options.excludedBusinessIds?.length||options.readPort||options.now)return getMarketplaceDiscoveryView(options);
 const hideExamples=Boolean(options.hideExamples);
 return coalescePublicDiscovery(JSON.stringify([scope,search,hideExamples]),()=>
  !hasMarketCriteria(search)&&search.page===1?cachedIndependentBrowse(scope,hideExamples):getMarketplaceDiscoveryView({...options,readPort:publicDiscoveryReads}));
}

/** Public web adapter projects current showroom covers and verification. */
export async function getIndependentPublicMarketplace(scope:MarketScope,search:MarketSearch,hideExamples = false) {
  const view=await withProducerMapStatus(await getCachedIndependentMarketplace({scope,q:search.query,industry:search.categories,subcategory:search.subcategory,country:search.countries,city:search.cities,place:search.legacyPlaces,madeToOrder:search.madeToOrder,...marketOfferingFilters(search),page:search.page,hideExamples}));
  if(!ownerPageEditorEnabled()||!view.showrooms.length)return view;
  const covers=await runtimeCurrentPageCovers(view.showrooms.map(s=>s.id));
  return {...view,showrooms:view.showrooms.map(s=>({...s,heroImagePath:covers.get(s.id)||s.heroImagePath}))};
}
