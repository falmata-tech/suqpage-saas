import React,{useEffect,useRef,useState} from 'react';
import {View,Text,TextInput,Pressable,StyleSheet,Platform,useWindowDimensions} from 'react-native';
import type {Market} from '@africmade/contracts';
import {emptyMarketSearch,hasMarketCriteria,marketOfferingFilterCount,marketOfferingFilterDraft,applyMarketOfferingFilterDraft,type MarketOfferingFilterInput,type MarketScope,type MarketSearch} from '../../../lib/market-search';
import {disclosedAvailability,disclosedAvailabilityLabels} from '../../../lib/offerings';
import {SUPPLY_UNITS} from '../../../lib/offering-terms';
import {countryName} from '../../../lib/countries';
import {useApp} from './runtime';
import type {MarketSwitchPosition} from '../../../lib/market-switch-position';
import type {ExampleVisibility} from '../../../lib/example-visibility';
import {checkboxKeyboard,ExampleVisibilityToggle} from './ExampleVisibility';
import {Sheet,CategoryArt} from './chrome';
import {Icon,Button,Field,Copy,Chip,Status,colors} from './ui';
type OptionPicker='category'|'subcategory'|'country'|'city'|'terms';
type Picker=''|'filters'|'display'|OptionPicker;
export default function MarketSearchControls({scope,value,onChange,metadata,active=true,optionsCurrent=true,exampleVisibility,switchPosition}:{scope:MarketScope;value:MarketSearch;onChange:(value:MarketSearch)=>void;metadata:Pick<Market,'categories'|'countries'|'places'|'subcategories'|'hasMadeToOrder'>|null;active?:boolean;optionsCurrent?:boolean;exampleVisibility?:ExampleVisibility;switchPosition?:MarketSwitchPosition}) {
 const {t,locale}=useApp(),{width,fontScale}=useWindowDimensions();const [contentWidth,setContentWidth]=useState(Math.max(0,width-24)),[picker,setPicker]=useState<Picker>(''),[text,setText]=useState('');
 const [terms,setTerms]=useState<MarketOfferingFilterInput>({}),[termsError,setTermsError]=useState(false);
 const trigger=useRef<View>(null),choiceTriggers=useRef<Partial<Record<OptionPicker,View|null>>>({}),returnTrigger=useRef<'filters'|OptionPicker>('filters'),restoreFocus=useRef(false),lastScope=useRef(scope);
 const enlarged=fontScale>1.3,wide=contentWidth>=960&&!enlarged,ready=metadata!==null;
 const iconTrigger=contentWidth<245&&!enlarged;
 const overview=picker==='filters',display=picker==='display',overviewAvailable=ready||Boolean(exampleVisibility);
 const sheetAvailable=overview?overviewAvailable:ready;
 const termsCount=marketOfferingFilterCount(value);
 const count=value.categories.length+Number(Boolean(value.subcategory))+value.countries.length+value.cities.length+Number(value.madeToOrder)+termsCount;
 const customDisabled=!value.madeToOrder&&(!optionsCurrent||metadata?.hasMadeToOrder===false);
 const change=(patch:Partial<MarketSearch>)=>onChange({...value,...patch,page:1});
 const title=display?'Display options':picker==='filters'?'Filters':picker==='terms'?'Supply details':picker==='category'?'Categories':picker==='subcategory'?'Subcategory':picker==='country'?'Country':'City';
 const choices=picker==='category'?(metadata?.categories||[]).map(c=>({...c,label:t(c.label)}))
  :picker==='subcategory'?(metadata?.subcategories||[]).map(name=>({key:name,label:t(name)}))
  :picker==='country'?(metadata?.countries||[]).map(c=>({key:c.code,label:countryName(c.code,locale)}))
  :picker==='city'?(metadata?.places||[]).filter(c=>c.countryCode&&value.countries.includes(c.countryCode)).map(c=>({...c,label:`${c.label} · ${countryName(c.countryCode!,locale)}`})):[];
 const selected=picker==='category'?value.categories:picker==='subcategory'?(value.subcategory?[value.subcategory]:[]):picker==='country'?value.countries:value.cities;
 for(const key of selected)if(!choices.some(choice=>choice.key===key))choices.push({key,label:picker==='country'?countryName(key,locale):picker==='city'?key.split(':').slice(1).join(':'):t(key)});
 const visibleChoices=choices.filter(c=>c.label.toLocaleLowerCase().includes(text.toLocaleLowerCase()));
 useEffect(()=>{
  if(!picker&&restoreFocus.current){
   restoreFocus.current=false;if(!active||!overviewAvailable||lastScope.current!==scope)return;
   const previous=returnTrigger.current,direct=previous!=='filters'&&(previous!=='city'||value.countries.length>0)?choiceTriggers.current[previous]:null;
   (wide?direct||choiceTriggers.current.category:trigger.current)?.focus();
  }
 },[picker]);
 useEffect(()=>{if(lastScope.current!==scope||!active||!sheetAvailable){lastScope.current=scope;setPicker('');setText('');restoreFocus.current=false;}},[scope,active,sheetAvailable]);
 function close(){restoreFocus.current=true;setPicker('');}
 function openChoice(next:OptionPicker){
  if(!ready)return;
  if(!picker)returnTrigger.current=next;
  if(next==='terms'){setTerms(marketOfferingFilterDraft(value));setTermsError(false);}
  setText('');setPicker(next);
 }
 function updateTerms(patch:MarketOfferingFilterInput){setTerms({...terms,...patch});setTermsError(false);}
 function applyTerms(){try{change(applyMarketOfferingFilterDraft(terms));close();}catch{setTermsError(true);}}
 function choose(key:string){if(!optionsCurrent&&!selected.includes(key))return;const next=selected.includes(key)?selected.filter(k=>k!==key):[...selected,key].slice(0,16);
  if(picker==='category')change({categories:next,subcategory:undefined});else if(picker==='subcategory')change({subcategory:value.subcategory===key?undefined:key});else if(picker==='country')change({countries:next,cities:value.cities.filter(c=>next.includes(c.split(':')[0]))});else if(picker==='city')change({cities:next});
 }
 const positionOption=switchPosition&&<Pressable accessibilityRole="checkbox" accessibilityState={{checked:switchPosition.inToolbar}} aria-checked={switchPosition.inToolbar} onPress={()=>switchPosition.setInToolbar(!switchPosition.inToolbar)} {...checkboxKeyboard(()=>switchPosition.setInToolbar(!switchPosition.inToolbar))} style={s.option}>
  <View style={[s.checkBox,switchPosition.inToolbar&&s.checkedBox]}>{switchPosition.inToolbar&&<Icon name="check" size={16} color={colors.brand}/>}</View>
  <Text style={s.optionText}>{t('Switch in toolbar')}</Text>
 </Pressable>;
 function renderFilters(overview:boolean){return <View testID={`${scope}-filters`} style={[s.filters,wide&&s.wideFilters,wide&&!overview&&{minWidth:398},overview&&s.overviewFilters]}>
  {([{key:'category',label:'Category',count:value.categories.length,icon:'grid'},...(value.categories.length && (metadata?.subcategories?.length || value.subcategory)?[{key:'subcategory' as const,label:'Subcategory',count:Number(Boolean(value.subcategory)),icon:'grid' as const}]:[]),{key:'country',label:'Country',count:value.countries.length,icon:'globe'},{key:'city',label:'City',count:value.cities.length,icon:'pin'},{key:'terms',label:'Supply details',count:termsCount,icon:'list'}] as const).map(f=><Pressable key={f.key} ref={node=>{if(!overview)choiceTriggers.current[f.key]=node;}} accessibilityRole="button" accessibilityLabel={t(f.label)+(f.count?` (${f.count})`:'')} accessibilityState={{disabled:!ready||f.key==='city'&&!value.countries.length,selected:f.count>0}} aria-expanded={picker===f.key} aria-disabled={!ready||f.key==='city'&&!value.countries.length} disabled={!ready||f.key==='city'&&!value.countries.length} onPress={()=>openChoice(f.key)} style={[s.filter,wide&&!overview&&s.wideGeo,overview&&s.overviewChoice,f.count>0&&s.active,(!ready||f.key==='city'&&!value.countries.length)&&{opacity:.65}]}>
   {(overview||wide)&&<Icon name={f.icon} size={overview?18:14}/>}<Text style={[s.filterText,overview&&s.overviewText]}>{t(f.label)}</Text>{f.count>0?<Text style={s.count} testID={`${scope}-${f.key}-count`}>{f.count}</Text>:<Icon name="down" size={11}/>}</Pressable>)}
  <Pressable accessibilityRole="checkbox" disabled={customDisabled} accessibilityLabel={t('Made to order')} accessibilityState={{checked:value.madeToOrder,disabled:customDisabled}} aria-checked={value.madeToOrder} onPress={()=>change({madeToOrder:!value.madeToOrder})} {...checkboxKeyboard(()=>{if(!customDisabled)change({madeToOrder:!value.madeToOrder});})} style={[s.filter,s.customFilter,customDisabled&&{opacity:.45},wide&&!overview&&s.wideCustom,overview&&s.overviewChoice,value.madeToOrder&&s.active]}><Icon name={value.madeToOrder?'check':'package'} size={overview?18:14}/><Text style={[s.filterText,overview&&s.overviewText]}>{t('Made to order')}</Text></Pressable>
  {exampleVisibility&&<ExampleVisibilityToggle preference={exampleVisibility}/>}
  {overview?positionOption:switchPosition&&<Pressable accessibilityRole="button" accessibilityLabel={t('Display options')} disabled={!ready} onPress={()=>{returnTrigger.current='filters';setPicker('display');}} style={s.filter}><Icon name="sliders" size={17}/></Pressable>}
 </View>;}
 return <View testID={`${scope}-controls`} onLayout={event=>setContentWidth(event.nativeEvent.layout.width)} style={[s.controls,wide&&s.wideControls]}>
  <View testID={`${scope}-search`} style={[s.search,wide&&s.wideSearch]}>{!iconTrigger&&<Icon name="search" size={18}/>}<TextInput accessibilityLabel={t(scope==='businesses'?'Search businesses':'Search products')} placeholder={t('Search')} placeholderTextColor={colors.muted} value={value.query} maxLength={80} onChangeText={query=>change({query})} style={s.input} returnKeyType="search"/>
   {Boolean(value.query)&&<Pressable accessibilityRole="button" accessibilityLabel={t('Clear search')} onPress={()=>change({query:''})} style={s.clearQuery}><Icon name="close" size={17}/></Pressable>}
   {wide&&hasMarketCriteria(value)&&<Pressable accessibilityRole="button" accessibilityLabel={t('Clear all')} onPress={()=>onChange(emptyMarketSearch())} style={s.clear}><Text style={s.clearText}>{t('Clear')}</Text></Pressable>}
  </View>
  {wide?renderFilters(false):<Pressable ref={trigger} testID={`${scope}-filter-trigger`} accessibilityRole="button" accessibilityLabel={count?t('Filters, {count} selected',{count}):t('Filters')} accessibilityState={{expanded:Boolean(picker),disabled:!overviewAvailable}} aria-expanded={Boolean(picker)} disabled={!overviewAvailable} onPress={()=>{if(!overviewAvailable)return;returnTrigger.current='filters';setPicker('filters');}} style={[s.filterTrigger,iconTrigger&&s.iconTrigger,count>0&&s.active,!overviewAvailable&&{opacity:.65}]}>{iconTrigger?<Icon name="sliders" size={18}/>:<Text style={s.triggerText}>{t('Filters')}</Text>}{count>0?<Text testID={`${scope}-filter-count`} style={s.count}>{count}</Text>:!iconTrigger?<Icon name="down" size={12}/>:null}</Pressable>}
  <Sheet visible={active&&sheetAvailable&&Boolean(picker)} title={t(title)} onClose={close}>
   {display?<>{positionOption}<Button label={t('Done')} onPress={close}/></>:overview?<>{renderFilters(true)}<View style={s.actions}><View style={s.action}><Button secondary wrapLabel label={t('Clear all')} disabled={!hasMarketCriteria(value)} onPress={()=>onChange(emptyMarketSearch())}/></View><View style={s.action}><Button wrapLabel label={t('Done')} onPress={close}/></View></View></>:picker==='terms'?<>
    <Button secondary label={t('Back to filters')} onPress={()=>setPicker('filters')}/>
    <Copy heading>{t('Availability')}</Copy>
    <View style={s.termChips}>
     <Chip label={t('Any availability')} selected={!terms.availability} minHeight={48} onPress={()=>updateTerms({availability:undefined})}/>
     {disclosedAvailability.map(status=><Chip key={status} label={t(disclosedAvailabilityLabels[status])} selected={terms.availability===status} minHeight={48} onPress={()=>updateTerms({availability:status})}/>)}
    </View>
    {([{key:'priceListed',label:'Price listed'},{key:'capacityListed',label:'Supply capacity listed'}] as const).map(({key,label})=>{
     const checked=Boolean(terms[key]),toggle=()=>updateTerms({[key]:!checked});
     return <Pressable key={key} accessibilityRole="checkbox" accessibilityState={{checked}} aria-checked={checked} onPress={toggle} {...checkboxKeyboard(toggle)} style={s.option}>
      <View style={[s.checkBox,checked&&s.checkedBox]}>{checked&&<Icon name="check" size={16} color={colors.brand}/>}</View><Text style={s.optionText}>{t(label)}</Text>
     </Pressable>;
    })}
    <Field label={t('Order quantity')} keyboardType="number-pad" maxLength={9} value={String(terms.orderQuantity??'')} onChangeText={orderQuantity=>updateTerms({orderQuantity})}/>
    <Copy heading>{t('Quantity unit')}</Copy>
    <View style={s.termChips}>
     <Chip label={t('Choose a unit')} selected={!terms.supplyUnit} minHeight={48} onPress={()=>updateTerms({supplyUnit:undefined})}/>
     {SUPPLY_UNITS.map(([unit,label])=><Chip key={unit} label={t(label)} selected={terms.supplyUnit===unit} minHeight={48} onPress={()=>updateTerms({supplyUnit:unit})}/>)}
    </View>
    <Copy muted>{t('Quantity matches the producer’s published order range.')}</Copy>
    {termsError&&<Status error={t('Choose a unit and enter a positive whole quantity.')}/>}
    <View style={s.actions}><View style={s.action}><Button secondary wrapLabel label={t('Clear')} onPress={()=>{setTerms({});setTermsError(false);}}/></View><View style={s.action}><Button wrapLabel label={t('Apply filters')} onPress={applyTerms}/></View></View>
   </>:<>
    <Button secondary label={t('Back to filters')} onPress={()=>{setText('');setPicker('filters');}}/>
    {choices.length>8&&<Field label={t('Filter options')} placeholder={t('Search')} value={text} onChangeText={setText}/>}
    {visibleChoices.map(c=><Pressable key={c.key} accessibilityRole="checkbox" disabled={!optionsCurrent&&!selected.includes(c.key)} accessibilityState={{checked:selected.includes(c.key),disabled:!optionsCurrent&&!selected.includes(c.key)}} aria-checked={selected.includes(c.key)} onPress={()=>choose(c.key)} {...checkboxKeyboard(()=>choose(c.key))} style={[s.option,!optionsCurrent&&!selected.includes(c.key)&&{opacity:.5}]}><View style={[s.checkBox,selected.includes(c.key)&&s.checkedBox]}>{selected.includes(c.key)&&<Icon name="check" size={16} color={colors.brand}/>}</View>{picker==='category'&&<CategoryArt name={c.key} size={26}/>}<Text style={s.optionText}>{c.label}</Text></Pressable>)}
    {!visibleChoices.length&&<Copy>{t('No matches found')}</Copy>}
    <View style={s.actions}><View style={s.action}><Button secondary wrapLabel label={t('Clear')} onPress={()=>{if(picker==='category')change({categories:[],subcategory:undefined});else if(picker==='subcategory')change({subcategory:undefined});else if(picker==='country')change({countries:[],cities:[]});else change({cities:[]});}}/></View><View style={s.action}><Button wrapLabel label={t('Done')} onPress={close}/></View></View>
   </>}
  </Sheet>
 </View>;
}
const s=StyleSheet.create({
 termChips:{flexDirection:'row',flexWrap:'wrap',gap:7},
 checkBox:{width:22,height:22,flexShrink:0,borderWidth:1.5,borderColor:colors.muted,borderRadius:4,alignItems:'center',justifyContent:'center',backgroundColor:'white'},checkedBox:{borderColor:colors.brand,backgroundColor:colors.soft},
 controls:{flexDirection:'row',alignItems:'stretch',gap:6},wideControls:{gap:8},search:{flex:1,minWidth:0,flexDirection:'row',alignItems:'center',minHeight:44,paddingLeft:10,backgroundColor:'white',borderWidth:1,borderColor:colors.line,borderRadius:9},wideSearch:{minWidth:220},input:{flex:1,minWidth:0,minHeight:44,padding:7,fontSize:16,color:colors.ink},clearQuery:{minHeight:44,width:44,alignItems:'center',justifyContent:'center'},
 filterTrigger:{minWidth:72,maxWidth:144,minHeight:44,flexShrink:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:6,paddingHorizontal:9,paddingVertical:5,borderRadius:9,borderWidth:1,borderColor:colors.line,backgroundColor:'white'},triggerText:{flexShrink:1,fontSize:13,lineHeight:18,textAlign:'center',fontWeight:'700',color:colors.ink},
 iconTrigger:{minWidth:44,paddingHorizontal:6,gap:3},
 filters:{flexDirection:'row',gap:6,alignItems:'stretch'},wideFilters:{flex:2},wideGeo:{minWidth:84},wideCustom:{minWidth:128},filter:{flex:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:3,minWidth:44,minHeight:44,paddingHorizontal:4,paddingVertical:5,borderRadius:8,borderWidth:1,borderColor:colors.line,backgroundColor:'white'},customFilter:{flex:1.5,paddingHorizontal:2},active:{borderColor:colors.brand,backgroundColor:colors.soft},filterText:{flexShrink:1,minWidth:0,maxWidth:'100%',fontSize:12,lineHeight:16,textAlign:'center',fontWeight:'600',color:colors.ink},count:{fontSize:10,fontWeight:'700',color:'white',backgroundColor:colors.brand,minWidth:16,textAlign:'center',borderRadius:8,paddingHorizontal:3,lineHeight:16},
 // A zero flex basis collapses the overview while its rows overflow into actions.
 overviewFilters:{flexDirection:'column',gap:8,flex:undefined,flexGrow:0,flexShrink:0,flexBasis:'auto'},overviewChoice:{flex:undefined,flexGrow:0,flexShrink:0,flexBasis:'auto',minHeight:48,paddingHorizontal:12,paddingVertical:10,gap:10,justifyContent:'flex-start'},overviewText:{flex:1,textAlign:'left',fontSize:14,lineHeight:20},actions:{flexDirection:'row',gap:10},action:{flex:1,minWidth:0},clear:{paddingHorizontal:9,minWidth:44,minHeight:44,justifyContent:'center',flexShrink:0},clearText:{color:colors.brand,fontSize:12,lineHeight:16,textAlign:'center'},option:{minHeight:48,flexDirection:'row',alignItems:'center',gap:10,padding:8},optionText:{flex:1,fontSize:15,color:colors.ink},
});
