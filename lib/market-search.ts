import {normalizeDiscoveryCategories,normalizeDiscoveryPlaces} from './discovery-contract';
import {isCountryCode} from './countries';
import {disclosedAvailability, type DisclosedAvailability} from './offerings';
import {isSupplyUnit, parseSupplyQuantity, type SupplyUnit} from './offering-terms';
export const MARKET_MAP_LIMIT = 200;
export const MARKET_PRODUCT_BATCH_SIZE = 12;
export type MarketScope = 'businesses'|'products';
export type MarketOfferingFilters = {
 availability?: DisclosedAvailability;
 priceListed?: boolean;
 capacityListed?: boolean;
 orderQuantity?: number;
 supplyUnit?: SupplyUnit;
};
export type MarketOfferingFilterInput = {
 availability?: string;
 priceListed?: boolean|string;
 capacityListed?: boolean|string;
 orderQuantity?: number|string;
 supplyUnit?: string;
};
export const MARKET_OFFERING_FILTER_KEYS = ['availability','priceListed','capacityListed','orderQuantity','supplyUnit'] as const;
export type MarketSearch = MarketOfferingFilters & {query:string;subcategory?:string;categories:string[];countries:string[];cities:string[];madeToOrder:boolean;page:number;legacyPlaces?:string[]};
export const emptyMarketSearch=():MarketSearch=>({query:'',categories:[],countries:[],cities:[],madeToOrder:false,page:1});
export class MarketSearchError extends Error {
 constructor(){super('Check your search filters.');}
}
function booleanFilter(value:boolean|string|undefined):boolean {
 if(value===undefined||value===false||value==='false'||value==='0')return false;
 if(value===true||value==='true'||value==='1')return true;
 throw new MarketSearchError();
}
export function marketOfferingFilters({availability,priceListed,capacityListed,orderQuantity,supplyUnit}:MarketOfferingFilters):MarketOfferingFilters {
 return {availability,priceListed,capacityListed,orderQuantity,supplyUnit};
}

export function normalizeMarketOfferingFilters(input:MarketOfferingFilterInput = {}):MarketOfferingFilters {
 const {availability,supplyUnit}=input;
 if(availability!==undefined&&!disclosedAvailability.includes(availability as DisclosedAvailability))throw new MarketSearchError();
 let orderQuantity:number|null;
 try {orderQuantity=parseSupplyQuantity(input.orderQuantity);} catch {throw new MarketSearchError();}
 if((input.orderQuantity!==undefined&&orderQuantity===null)
   || (supplyUnit===undefined)!==(orderQuantity===null)
   || (supplyUnit!==undefined&&!isSupplyUnit(supplyUnit)))throw new MarketSearchError();
 return {
  ...(availability?{availability:availability as DisclosedAvailability}:{}),
  ...(booleanFilter(input.priceListed)?{priceListed:true}:{}),
  ...(booleanFilter(input.capacityListed)?{capacityListed:true}:{}),
  ...(orderQuantity&&isSupplyUnit(supplyUnit)?{orderQuantity,supplyUnit}:{}),
 };
}

export function marketOfferingFilterDraft(filters: MarketOfferingFilters): MarketOfferingFilterInput {
 return {...marketOfferingFilters(filters),orderQuantity:filters.orderQuantity?.toString()};
}

export function applyMarketOfferingFilterDraft(draft: MarketOfferingFilterInput): MarketOfferingFilters {
 return marketOfferingFilters(normalizeMarketOfferingFilters({
  ...draft, availability:draft.availability||undefined, orderQuantity:draft.orderQuantity||undefined, supplyUnit:draft.supplyUnit||undefined,
 }));
}

export function marketOfferingFilterCount(filters: MarketOfferingFilters): number {
 return Number(Boolean(filters.availability))+Number(Boolean(filters.priceListed))
  +Number(Boolean(filters.capacityListed))+Number(Boolean(filters.orderQuantity&&filters.supplyUnit));
}

export function readMarketOfferingFilterInput(p:URLSearchParams,prefix=''): MarketOfferingFilterInput {
 return Object.fromEntries(MARKET_OFFERING_FILTER_KEYS.flatMap(key=>{
  const value=p.get(prefix+key);
  return value===null?[]:[[key,value]];
 }));
}

const values=(input:string|readonly string[]|undefined)=> (typeof input==='string'?[input]:input||[]).slice(0,32).flatMap(v=>v.slice(0,3000).split('|'));
export function cityLocation(key:string):{country:string;city:string}|null {
 const colon=key.indexOf(':'),country=key.slice(0,colon),city=key.slice(colon+1).trim();
 return colon>0&&isCountryCode(country)&&city.length>0&&city.length<=100&&!/[\u0000-\u001f\u007f]/.test(city)?{country,city}:null;
}
export function normalizeMarketSearch(input:MarketOfferingFilterInput & {q?:string;category?:string|readonly string[];subcategory?:string;country?:string|readonly string[];city?:string|readonly string[];place?:string|readonly string[];madeToOrder?:boolean|string;offeringType?:string;page?:string|number}):MarketSearch {
 if(input.offeringType!==undefined&&input.offeringType!==''&&input.offeringType!=='products')throw new MarketSearchError();
 const categories=normalizeDiscoveryCategories(input.category);
 if(input.subcategory && (!categories.length || input.subcategory.length>100 || /[\u0000-\u001f\u007f]/.test(input.subcategory)))throw new MarketSearchError();
 return {query:(input.q||'').normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,80),
 categories,...(input.subcategory?{subcategory:input.subcategory}:{}),...normalizeMarketOfferingFilters(input),
 countries:[...new Set(values(input.country).filter(isCountryCode))].sort().slice(0,16),
 cities:[...new Set(values(input.city).filter(key=>Boolean(cityLocation(key))))].sort().slice(0,16),
 madeToOrder:booleanFilter(input.madeToOrder),
 page:Math.max(1,Math.min(100000,Number.parseInt(String(input.page||1),10)||1)),...(normalizeDiscoveryPlaces(input.place).length?{legacyPlaces:normalizeDiscoveryPlaces(input.place)}:{})};
}
export function hasMarketCriteria(search:MarketSearch):boolean {return Boolean(search.query.trim()||search.categories.length||search.countries.length||search.cities.length||search.madeToOrder||search.legacyPlaces?.length||marketOfferingFilterCount(search));}
export function marketSearchParams(scope:MarketScope,search:MarketSearch):URLSearchParams {
 const p=new URLSearchParams({scope});if(search.query)p.set('q',search.query);
 for(const c of search.categories)p.append('category',c);
 if(search.subcategory)p.set('subcategory',search.subcategory);
 for(const c of search.countries)p.append('country',c);
 for(const c of search.cities)p.append('city',c);
 for(const c of search.legacyPlaces||[])p.append('place',c);
 if(search.madeToOrder)p.set('madeToOrder','true');
 for(const key of MARKET_OFFERING_FILTER_KEYS)if(search[key])p.set(key,String(search[key]));
 if(search.page>1)p.set('page',String(search.page));return p;
}
export function readMarketSearch(p:URLSearchParams,prefix=''):MarketSearch {
 if(!validMarketFilterParams(p,prefix))throw new MarketSearchError();
 return normalizeMarketSearch({q:p.get(prefix+'q')||'',category:p.getAll(prefix+'category'),subcategory:p.get(prefix+'subcategory')||undefined,country:p.getAll(prefix+'country'),city:p.getAll(prefix+'city'),place:p.getAll(prefix+'place'),madeToOrder:p.get(prefix+'madeToOrder')??undefined,offeringType:p.get(prefix+'offeringType')||'',page:p.get(prefix+'page')||'1',...readMarketOfferingFilterInput(p,prefix)});
}
/** Retired or malformed explicit type criteria must never broaden a query. */
export function validMarketFilterParams(p:URLSearchParams,prefix=''):boolean {
 const mode=p.getAll(prefix+'madeToOrder'),legacy=p.getAll(prefix+'offeringType');
 if(MARKET_OFFERING_FILTER_KEYS.some(key=>p.getAll(prefix+key).length>1))return false;
 try {normalizeMarketOfferingFilters(readMarketOfferingFilterInput(p,prefix));} catch {return false;}
 return p.getAll(prefix+'subcategory').length<=1 && mode.length<=1&&mode.every(value=>['true','false','1','0'].includes(value))
  &&legacy.length<=1&&legacy.every(value=>value===''||value==='products');
}
/** Reject malformed explicit geographic criteria instead of broadening a query. */
export function validMarketLocationParams(p:URLSearchParams):boolean {
 const countries=p.getAll('country').flatMap(value=>value.split('|')),cities=p.getAll('city').flatMap(value=>value.split('|'));
 return countries.length<=16&&cities.length<=16&&countries.every(isCountryCode)&&cities.every(value=>Boolean(cityLocation(value)));
}
export function marketWorkspaceParams(mode:MarketScope,business:MarketSearch,product:MarketSearch):URLSearchParams {
 const p=new URLSearchParams({view:mode==='products'?'search':'map'});
 for(const [prefix,scope,search] of [['b.','businesses',business],['p.','products',product]] as const)
  marketSearchParams(scope,search).forEach((value,key)=>{if(key!=='scope')p.append(prefix+key,value);});
 return p;
}

/** The active view owns the criteria until the visitor switches views. */
export function carryMarketSearch(source: MarketSearch, destination: MarketSearch): MarketSearch {
 const next = {...source, page:1};
 return marketSearchParams('products', next).toString() === marketSearchParams('products', {...destination,page:1}).toString()
  ? destination : next;
}
