'use client';
import {useEffect,useRef,useState} from 'react';
import {useLocale} from 'next-intl';
import {Search,X,ChevronDown,ChevronLeft,MapPin,Grid2X2,Globe,Check,Settings2,SlidersHorizontal} from 'lucide-react';
import {useUiText} from '@/lib/i18n/ui';
import {countryName} from '@/lib/countries';
import {emptyMarketSearch,hasMarketCriteria,marketOfferingFilterCount,marketOfferingFilterDraft,applyMarketOfferingFilterDraft,type MarketOfferingFilterInput,type MarketScope,type MarketSearch} from '@/lib/market-search';
import {disclosedAvailability,disclosedAvailabilityLabels} from '@/lib/offerings';
import {SUPPLY_UNITS} from '@/lib/offering-terms';
import type {MarketplaceDiscoveryView} from '@/lib/discovery';
import styles from './IndependentMarket.module.css';
import type {MarketSwitchPosition} from '@/lib/market-switch-position';
import type {ExampleVisibility} from '@/lib/example-visibility';

export default function MarketSearchControls({scope,value,onChange,metadata,ready,optionsCurrent=true,exampleVisibility,switchPosition}:{scope:MarketScope;value:MarketSearch;onChange:(value:MarketSearch)=>void;metadata:Pick<MarketplaceDiscoveryView,'places'|'countries'|'industries'|'subcategories'|'hasMadeToOrder'>;ready:boolean;optionsCurrent?:boolean;exampleVisibility?:ExampleVisibility;switchPosition?:MarketSwitchPosition}) {
 const t=useUiText(),locale=useLocale(),dialog=useRef<HTMLDialogElement>(null);
 const filterTrigger=useRef<HTMLButtonElement>(null);
 const [picker,setPicker]=useState(''),[filterText,setFilterText]=useState(''),[fromOverview,setFromOverview]=useState(false);
 const [terms,setTerms]=useState<MarketOfferingFilterInput>({}),[termsError,setTermsError]=useState(false);
 const isOpen=Boolean(picker),overview=picker==='filters',showTerms=picker==='terms';
 const display=picker==='display';
 const title=display?'Display options':overview?'Filters':showTerms?'Supply details':picker==='category'?'Categories':picker==='subcategory'?'Subcategory':picker==='country'?'Country':'City';
 useEffect(()=>{
  if(!isOpen)return;const previous=document.activeElement as HTMLElement|null,host=filterTrigger.current?.parentElement;dialog.current?.showModal();
  return()=>{dialog.current?.close();const visible=(element:HTMLElement|null|undefined)=>Boolean(element?.isConnected&&element.getClientRects().length),direct=host?.querySelector<HTMLElement>('[data-inline-filters] button:not(:disabled)'),search=host?.querySelector<HTMLElement>('input[type="search"]:not(:disabled)');const target=[previous,filterTrigger.current,direct,search].find(visible);target?.focus();};
 },[isOpen]);
 useEffect(()=>{
  if(!picker||!dialog.current?.open)return;
  dialog.current.querySelector<HTMLElement>(overview?'[data-filter-menu] button:not(:disabled)':'input[type="search"], [data-filter-options] input:not(:disabled), [data-filter-options] select:not(:disabled), [data-filter-back]')?.focus();
 },[picker,overview]);
 function change(patch:Partial<MarketSearch>){if(ready)onChange({...value,...patch,page:1});}
 const choices=picker==='category'?metadata.industries.filter(c=>c.key!=='all').map(c=>({key:c.key,label:t(c.shortLabel)}))
  :picker==='subcategory'?(metadata?.subcategories||[]).map(name=>({key:name,label:t(name)}))
  :picker==='country'?(metadata.countries||[]).map(c=>({key:c.code,label:countryName(c.code,locale)}))
  :metadata.places.filter(p=>p.countryCode&&value.countries.includes(p.countryCode)).map(p=>({key:p.key,label:`${p.city} · ${countryName(p.countryCode!,locale)}`}));
 const selected=picker==='category'?value.categories:picker==='subcategory'?(value.subcategory?[value.subcategory]:[]):picker==='country'?value.countries:value.cities;
 for(const key of selected)if(!choices.some(choice=>choice.key===key))choices.push({key,label:picker==='country'?countryName(key,locale):picker==='city'?key.split(':').slice(1).join(':'):t(key)});
 function select(key:string) {
  const next=selected.includes(key)?selected.filter(c=>c!==key):[...selected,key].slice(0,16);
  if(picker==='category')change({categories:next,subcategory:undefined});else if(picker==='subcategory')change({subcategory:value.subcategory===key?undefined:key});
  else if(picker==='country')change({countries:next,cities:value.cities.filter(c=>next.includes(c.split(':')[0]))});
  else change({cities:next});
 }
 function openPicker(key:string,viaOverview=false){
  if(!ready)return;
  if(key==='terms'){setTerms(marketOfferingFilterDraft(value));setTermsError(false);}
  setFilterText('');setFromOverview(viaOverview);setPicker(key);
 }
 function updateTerms(patch:MarketOfferingFilterInput){setTerms({...terms,...patch});setTermsError(false);}
 function applyTerms(){
  if(!ready)return;
  try{change(applyMarketOfferingFilterDraft(terms));setPicker('');}catch{setTermsError(true);}
 }
 const termsCount=marketOfferingFilterCount(value);
 const activeCount=value.categories.length+Number(Boolean(value.subcategory))+value.countries.length+value.cities.length+Number(value.madeToOrder)+termsCount;
 const exampleOption=exampleVisibility&&<label className="example-toggle"><input type="checkbox" checked={!exampleVisibility.hideExamples} onChange={event=>exampleVisibility.setHideExamples(!event.target.checked)}/>{t('Show examples')}</label>;
 const positionOption=switchPosition&&<label className="example-toggle"><input type="checkbox" checked={switchPosition.inToolbar} onChange={event=>switchPosition.setInToolbar(event.target.checked)}/>{t('Switch in toolbar')}</label>;
 const filterButtons=(inOverview=false)=><>
   {[{key:'category',label:'Category',count:value.categories.length,Icon:Grid2X2},...(value.categories.length && (metadata?.subcategories?.length || value.subcategory)?[{key:'subcategory' as const,label:'Subcategory',count:Number(Boolean(value.subcategory)),Icon:Grid2X2}]:[]),{key:'country',label:'Country',count:value.countries.length,Icon:Globe},{key:'city',label:'City',count:value.cities.length,Icon:MapPin},{key:'terms',label:'Supply details',count:termsCount,Icon:SlidersHorizontal}].map(f=><button key={f.key} type="button" disabled={!ready||f.key==='city'&&!value.countries.length} aria-haspopup="dialog" data-active={f.count>0} onClick={()=>openPicker(f.key,inOverview)}><f.Icon size={15} aria-hidden="true"/><span>{t(f.label)}</span>{f.count>0?<b>{f.count}</b>:<ChevronDown size={12} aria-hidden="true"/>}</button>)}
   <button type="button" disabled={!ready||(!value.madeToOrder&&(!optionsCurrent||metadata.hasMadeToOrder===false))} aria-pressed={value.madeToOrder} data-active={value.madeToOrder} onClick={()=>change({madeToOrder:!value.madeToOrder})}>{value.madeToOrder&&<Check size={15} aria-hidden="true"/>}<span>{t('Made to order')}</span></button>
  </>;
 return <div className={styles.controls} data-search-scope={scope}>
  <form role="search" aria-label={t(scope==='businesses'?'Search businesses':'Search products')} className={styles.search} onSubmit={event=>event.preventDefault()}>
   <Search size={19} aria-hidden="true"/><input type="search" disabled={!ready} maxLength={80} autoComplete="off" aria-label={t(scope==='businesses'?'Search businesses':'Search products')} placeholder={t('Search')} value={value.query} onChange={event=>change({query:event.target.value})}/>
   {value.query&&<button type="button" disabled={!ready} aria-label={t('Clear search')} onClick={()=>change({query:''})}><X size={18}/></button>}
   {hasMarketCriteria(value)&&<button type="button" disabled={!ready} className={styles.clear} aria-label={t('Clear all')} title={t('Clear all')} onClick={()=>{if(ready)onChange(emptyMarketSearch());}}>{t('Clear all')}</button>}
  </form>
  <button ref={filterTrigger} type="button" className={styles.compactFilters} disabled={!ready} aria-label={t('Filters, {count} selected',{count:activeCount})} aria-haspopup="dialog" aria-expanded={isOpen&&fromOverview} data-active={activeCount>0} onClick={()=>openPicker('filters',true)}><SlidersHorizontal size={16} aria-hidden="true"/><span>{t('Filters')}</span>{activeCount>0&&<b aria-hidden="true">{activeCount}</b>}</button>
  <div className={styles.filters} data-inline-filters>{filterButtons()}{exampleOption}{switchPosition&&<button type="button" disabled={!ready} aria-label={t('Display options')} title={t('Display options')} aria-haspopup="dialog" onClick={()=>openPicker('display')}><Settings2 size={17} aria-hidden="true"/></button>}</div>
  {picker&&<dialog ref={dialog} className={styles.filterDialog} aria-labelledby={`${scope}-filter-title`} onKeyDown={event=>{if(event.key==='Escape')event.stopPropagation();}} onCancel={event=>{event.preventDefault();setPicker('');}} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)setPicker('');}}}>
   <div className={styles.dialogHeading}>{fromOverview&&!overview&&<button type="button" data-filter-back aria-label={t('Back to filters')} onClick={()=>{setFilterText('');setPicker('filters');}}><ChevronLeft size={20}/></button>}<h2 id={`${scope}-filter-title`}>{t(title)}</h2><button type="button" aria-label={t('Close')} onClick={()=>setPicker('')}><X size={20}/></button></div>
   {display?<div className={styles.filterMenu} data-filter-options>{positionOption}</div>:overview?<div className={styles.filterMenu} data-filter-menu>{filterButtons(true)}{exampleOption}{positionOption}</div>:showTerms?<div className={styles.terms} data-filter-options>
    <div className={styles.termField}><label htmlFor={`${scope}-term-availability`}>{t('Availability')}</label><select id={`${scope}-term-availability`} value={terms.availability||''} onChange={event=>updateTerms({availability:event.target.value})}>
     <option value="">{t('Any availability')}</option>{disclosedAvailability.map(status=><option key={status} value={status}>{t(disclosedAvailabilityLabels[status])}</option>)}
    </select></div>
    <label className={styles.termCheck}><input type="checkbox" checked={Boolean(terms.priceListed)} onChange={event=>updateTerms({priceListed:event.target.checked})}/>{t('Price listed')}</label>
    <label className={styles.termCheck}><input type="checkbox" checked={Boolean(terms.capacityListed)} onChange={event=>updateTerms({capacityListed:event.target.checked})}/>{t('Supply capacity listed')}</label>
    <div className={styles.termQuantity}>
     <label>{t('Order quantity')}<input inputMode="numeric" maxLength={9} value={String(terms.orderQuantity??'')} onChange={event=>updateTerms({orderQuantity:event.target.value})}/></label>
     <div className={styles.termField}><label htmlFor={`${scope}-term-unit`}>{t('Quantity unit')}</label><select id={`${scope}-term-unit`} value={terms.supplyUnit||''} onChange={event=>updateTerms({supplyUnit:event.target.value})}>
      <option value="">{t('Choose a unit')}</option>{SUPPLY_UNITS.map(([unit,label])=><option key={unit} value={unit}>{t(label)}</option>)}
     </select></div>
    </div>
    <p>{t('Quantity matches the producer’s published order range.')}</p>
    {termsError&&<p role="alert" className={styles.termError}>{t('Choose a unit and enter a positive whole quantity.')}</p>}
   </div>:<>
    {choices.length>8&&<input type="search" disabled={!ready} aria-label={t('Filter options')} placeholder={t('Search')} value={filterText} onChange={event=>setFilterText(event.target.value)}/>}
    <div className={styles.options} data-filter-options>{choices.filter(c=>c.label.toLocaleLowerCase().includes(filterText.toLocaleLowerCase())).map(c=><label key={c.key}><input type="checkbox" disabled={!ready||(!optionsCurrent&&!selected.includes(c.key))} checked={selected.includes(c.key)} onChange={()=>select(c.key)}/><span>{c.label}</span></label>)}{!choices.length&&<p>{t('No matches found')}</p>}</div>
   </>}
   <div className={styles.dialogFooter}>{!display&&<button type="button" disabled={!ready} onClick={()=>{if(overview){if(ready)onChange(emptyMarketSearch());}else if(picker==='category')change({categories:[],subcategory:undefined});else if(picker==='subcategory')change({subcategory:undefined});else if(picker==='country')change({countries:[],cities:[]});else if(showTerms){setTerms({});setTermsError(false);}else change({cities:[]});}}>{t(overview?'Clear all':'Clear')}</button>}<button type="button" className="btn brand" onClick={showTerms?applyTerms:()=>setPicker('')}>{t(showTerms?'Apply filters':'Done')}</button></div>
  </dialog>}
 </div>;
}
