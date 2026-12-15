import { canInquireForAvailability } from "../../../../lib/offerings";
import {hasProducerMapBadge, producerMapLabel} from '../../../../lib/producer-verification';
import {useQuoteInventory} from '../../src/use-business-inquiry';
import {usePublicScrollInset} from '../../src/public-scroll-inset';
import MarketInquiryAdd from '../../src/MarketInquiryAdd';
import MarketSearchControls from '../../src/MarketSearchControls';
import {ExampleBadge} from '../../src/ExampleVisibility';
import ProductSupply from '../../src/ProductSupply';
import {carryMarketSearch,marketSearchParams,marketWorkspaceParams,type MarketScope,type MarketSearch} from '../../../../lib/market-search';
import {emptyMarketWorkspace,hasExplicitMarketIntent,tryMarketWorkspaceFromParams} from '../../../../lib/market-workspace';
import {useMarketFeed,type MarketBatch} from '../../../../lib/use-market-feed';
import {useAppForeground} from '../../src/use-app-foreground';
import {countryName} from '../../../../lib/countries';
import {MAP_MAX_ZOOM,MAP_NATIVE_MAX_ZOOM,mapGroupCapacity} from '../../../../lib/map/map-clustering';
import React,{useCallback,useEffect,useMemo,useRef,useState} from 'react';
import {View,Text,Pressable,FlatList,Animated,Platform,Keyboard,BackHandler,AccessibilityInfo,useWindowDimensions,StyleSheet,PanResponder} from 'react-native';
import {router,useFocusEffect,useIsFocused,useLocalSearchParams} from 'expo-router';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {readMarketSession,rememberMarketSession} from '../../src/market-session';
import type {Market,MapShop,SearchItem} from '@africmade/contracts';
import {API,request,secure,useApp} from '../../src/runtime';
import {Screen,Copy,Photo,Status,Icon,colors,Button,useOpenLink} from '../../src/ui';
import {IconButton,Sheet} from '../../src/chrome';
import MarketMap from '../../src/MarketMap';
import MapGroupPicker,{type MapGroupPosition} from '../../src/MapGroupPicker';
import {readMapReturnSession,rememberMapReturnSession} from '../../src/map-return-session';
import {initialMapView} from '../../src/native-map-model';
import {markerIndex,currentGroupMembers} from '../../src/map-markers';
import {ResourceSkeleton} from '../../src/ResourceLoading';
import {useBlockedBusinesses} from '../../src/blocked-businesses';
import type {MapControls,MapViewpoint} from '../../src/map-contract';
import {MARKET_COMPACT_COPY} from '../../../../lib/storefront-copy';
import {marketSwitchPositionKey} from "../../../../lib/market-switch-position";
import {MARKET_DECK,MARKET_DECK_STOPS,marketDeckFrames,marketDeckSwipe} from '../../../../lib/market-deck';
const EMPTY_SHOPS:MapShop[]=[];
const movedHandle=({dx,dy}:{dx:number;dy:number})=>Math.abs(dx)>MARKET_DECK.dragSlop&&Math.abs(dx)>Math.abs(dy)*1.3;
async function loadBatch(params:string,signal:AbortSignal):Promise<MarketBatch<Market,SearchItem>> {
 const data=await request<Market>('market?'+params,{signal});
 return {data,items:data.items,page:data.page,pages:data.pages,total:data.total};
}
function useIndependentMarket(scope:MarketScope,value:MarketSearch,excluded:string,active:boolean,enabled:boolean,hideExamples:boolean) {
 const key=marketSearchParams(scope,value).toString()+(excluded?'&exclude='+excluded:'')+(hideExamples?'&examples=0':'');
 return useMarketFeed(key,loadBatch,undefined,{scopeKey:JSON.stringify([API,scope,excluded,hideExamples]),refreshMs:15000,active,enabled});
}
export default function MarketScreen() {
 const blocked=useBlockedBusinesses(),{t,locale,exampleVisibility}=useApp(),openLink=useOpenLink(),{width,height:viewportHeight,fontScale}=useWindowDimensions(),insets=useSafeAreaInsets(),focused=useIsFocused();
 const inventory=useQuoteInventory(),inquiryInset=usePublicScrollInset();
 const hasInquiry=blocked.ready&&inventory.groups.some(group=>!blocked.list.some(b=>b.id===group.id)&&group.lines.length>0);
 const [switchInToolbar,setSwitchInToolbar]=useState(false);
 const switchChosen=useRef(false),switchWrite=useRef(Promise.resolve());
 useEffect(()=>{
  let active=true;
  const read=async()=>Platform.OS==='web'?window.localStorage.getItem(marketSwitchPositionKey):secure.getItem(marketSwitchPositionKey);
  read().then(value=>{if(active&&!switchChosen.current)setSwitchInToolbar(value==='toolbar');}).catch(()=>{});
  return ()=>{active=false;};
 },[]);
 function saveSwitchPosition(next:boolean){
  switchChosen.current=true;
  setSwitchInToolbar(next);
  const value=next?'toolbar':'bottom';
  switchWrite.current=switchWrite.current.then(()=>Platform.OS==='web'?window.localStorage.setItem(marketSwitchPositionKey,value):secure.setItem(marketSwitchPositionKey,value)).catch(()=>{});
 }
 const groupCapacity=mapGroupCapacity(Math.max(0,Math.min(700,width-insets.left-insets.right-24)),Math.max(0,viewportHeight-insets.top-insets.bottom-24),fontScale);
 const mapRouteFocused=useRef(focused);mapRouteFocused.current=focused;
 const incomingParams=useLocalSearchParams<Record<string,string|string[]>>(),incomingKey=JSON.stringify(incomingParams);
 const incoming=useMemo(()=>{const params=new URLSearchParams();for(const[key,value]of Object.entries(incomingParams))for(const item of Array.isArray(value)?value:[value])params.append(key,item);return params;},[incomingKey]);
 const incomingState=useMemo(()=>hasExplicitMarketIntent(incoming)?tryMarketWorkspaceFromParams(incoming):undefined,[incoming]);
 const invalidFilters=incomingState===null;
 const initial=useRef<ReturnType<typeof emptyMarketWorkspace>|null>(null);
 if(!initial.current)initial.current=incomingState??(invalidFilters?emptyMarketWorkspace():readMarketSession()||emptyMarketWorkspace());
 const [businessSearch,setBusinessSearch]=useState(initial.current.business),[productSearch,setProductSearch]=useState(initial.current.product),[panel,setPanel]=useState(initial.current.mode==='products');
 const businessScope=marketSearchParams('businesses',businessSearch).toString(),previousBusinessScope=useRef(businessScope);
 const [returned]=useState(()=>readMapReturnSession(API,businessScope));
 const [appliedIncomingKey,setAppliedIncomingKey]=useState(incomingKey);
 const [stageWidth,setStageWidth]=useState(width),[stageHeight,setStageHeight]=useState(500),[selected,setSelected]=useState<MapShop|null>(null),[nearbyIds,setNearbyIds]=useState<number[]>(returned?.ids||[]),[reduced,setReduced]=useState(false);
 const [pickerPosition,setPickerPosition]=useState<MapGroupPosition>({page:returned?.page||0,anchor:returned?.anchor??null});
 const camera=useRef<MapViewpoint>(returned?{center:returned.camera.center,zoom:Platform.OS==='web'?returned.camera.zoom:Math.max(1,returned.camera.zoom-1)}:initialMapView);
 const groupTrigger=useRef<{focus?:()=>void;isConnected?:boolean}|null>(null);
 const [attributionHeight,setAttributionHeight]=useState(19);
 const [mapZoom,setMapZoom]=useState(camera.current.zoom);
 const map=useRef<MapControls>(null),results=useRef<FlatList<SearchItem>>(null),progress=useRef(new Animated.Value(panel?1:0)).current;
 const swipeFill=useRef(new Animated.Value(0)).current;
 const panelState=useRef(panel),progressValue=useRef(panel?1:0),dragStart=useRef(0),dragOrigin=useRef(panel),dragged=useRef(false),animation=useRef<Animated.CompositeAnimation|null>(null);
 panelState.current=panel;
 const [frontProducts,setFrontProducts]=useState(panel),[swapping,setSwapping]=useState(false);
 const animationSequence=useRef(0);
 const animatePanel=useCallback((next:boolean)=>{
  animation.current?.stop();const sequence=++animationSequence.current,target=next?1:0;
  if(Math.abs(progressValue.current-target)<.001){progress.setValue(target);setSwapping(false);return;}
  setSwapping(true);animation.current=Animated.timing(progress,{toValue:target,duration:reduced?0:MARKET_DECK.duration,useNativeDriver:Platform.OS!=='web'});
  animation.current.start(({finished})=>{if(finished&&animationSequence.current===sequence)setSwapping(false);});
 },[progress,reduced]);
 const criteria = useRef({businessSearch, productSearch});
 criteria.current = {businessSearch, productSearch};
 const settlePanel=useCallback((next:boolean)=>{
  Keyboard.dismiss();
  if(next===panelState.current){animatePanel(next);return;}
  if(next) setProductSearch(previous=>carryMarketSearch(criteria.current.businessSearch,previous));
  else setBusinessSearch(previous=>carryMarketSearch(criteria.current.productSearch,previous));
  setPanel(next);
 },[animatePanel]);
 const handleGesture=useMemo(()=>PanResponder.create({
  onMoveShouldSetPanResponder:(_,g)=>movedHandle(g),
  onMoveShouldSetPanResponderCapture:(_,g)=>movedHandle(g),
  onPanResponderGrant:()=>{setSwapping(true);swipeFill.setValue(0);dragged.current=true;dragOrigin.current=panelState.current;dragStart.current=progressValue.current;animation.current?.stop();Keyboard.dismiss();},
  onPanResponderMove:(_,g)=>{
   const distance=marketDeckSwipe(g.dx,g.dy,dragOrigin.current);
   swipeFill.setValue(Math.min(1,distance/MARKET_DECK.swipeThreshold));
   if(!reduced)progress.setValue(Math.max(0,Math.min(1,dragStart.current+(dragOrigin.current?-1:1)*distance/MARKET_DECK.swipeTravel)));
  },
  onPanResponderRelease:(_,g)=>{swipeFill.setValue(0);settlePanel(marketDeckSwipe(g.dx,g.dy,dragOrigin.current)>=MARKET_DECK.swipeThreshold?!dragOrigin.current:dragOrigin.current);},
  onPanResponderTerminate:()=>{swipeFill.setValue(0);settlePanel(dragOrigin.current);},
  onPanResponderTerminationRequest:()=>true,
 }),[progress,reduced,settlePanel,swipeFill]);
 const foreground=useAppForeground();
 const hideExamples=Boolean(exampleVisibility?.hideExamples);
 const discoveryReady=!invalidFilters&&exampleVisibility?.ready!==false&&blocked.ready;
 const excluded=blocked.list.map(v=>v.id).join(','),active=focused&&foreground,businesses=useIndependentMarket('businesses',businessSearch,excluded,active&&!panel,discoveryReady,hideExamples),products=useIndependentMarket('products',productSearch,excluded,active&&panel,discoveryReady,hideExamples);
  const businessData=blocked.ready?businesses.batch?.data:undefined,productData=blocked.ready?products.batch?.data:undefined;
 const shops=useMemo(()=>blocked.ready?businessData?.showrooms.filter(s=>!blocked.list.some(b=>b.id===s.id))||EMPTY_SHOPS:EMPTY_SHOPS,[blocked.ready,businessData?.showrooms,blocked.list]);
 const currentMapIndex=useMemo(()=>markerIndex(shops,groupCapacity),[shops,groupCapacity]);
 const nearby=useMemo(()=>currentGroupMembers(currentMapIndex,shops,nearbyIds,mapZoom+(Platform.OS==='web'?0:1)),[currentMapIndex,nearbyIds,shops,mapZoom]);
  const mapReady=blocked.ready&&businesses.snapshotCurrent&&!businesses.loading&&!businesses.error;
 const selectedShop=mapReady&&selected&&(!nearbyIds.length||nearby.length>0)?shops.find(shop=>shop.id===selected.id)||null:null;
 const selectedLocation=selectedShop?[selectedShop.city.trim(),(selectedShop.countryCode?countryName(selectedShop.countryCode,locale):'')||selectedShop.region.trim()].filter((value,index,values)=>value&&values.indexOf(value)===index).join(' · '):'';
 useFocusEffect(useCallback(()=>{
  if(appliedIncomingKey===incomingKey)return;
  if(incomingState){setBusinessSearch(incomingState.business);setProductSearch(incomingState.product);setPanel(incomingState.mode==='products');}
  setAppliedIncomingKey(incomingKey);
 },[incomingKey,appliedIncomingKey,incomingState]));
 useFocusEffect(useCallback(()=>{
  // Apply explicit navigation before persisting; a bare Market return retains
  // the existing independent searches, loaded feed and mounted map.
  if(invalidFilters||appliedIncomingKey!==incomingKey)return;
  const state={mode:panel?'products' as const:'businesses' as const,business:businessSearch,product:productSearch};
  rememberMarketSession(state);
  // Expo can focus this tab before its asynchronous history transition finishes.
  // Never replace the outgoing page's URL during that interval.
  if(Platform.OS==='web'&&window.location.pathname==='/'){const params=marketWorkspaceParams(state.mode,businessSearch,productSearch);window.history.replaceState(window.history.state,'','/?'+params.toString());}
 },[businessSearch,productSearch,panel,incomingKey,appliedIncomingKey,invalidFilters]));
 // Expo Router owns browser Back/Forward and updates local route params. A raw
 // popstate listener would also consume the stale intermediate entry emitted by
 // the router's own history.go, which its navigation adapter deliberately ignores.
 useEffect(()=>{if(previousBusinessScope.current===businessScope)return;previousBusinessScope.current=businessScope;setSelected(null);setNearbyIds([]);setPickerPosition({page:0,anchor:null});saveReturn([],{page:0,anchor:null});},[businessScope]);
 useEffect(()=>{if(!blocked.ready||businesses.loading||!businessData||!nearbyIds.length||nearby.length)return;setSelected(null);setNearbyIds([]);setPickerPosition({page:0,anchor:null});saveReturn([],{page:0,anchor:null});},[blocked.ready,businesses.loading,businessData,nearbyIds,nearby.length]);
 useEffect(()=>{results.current?.scrollToOffset({offset:0,animated:false});},[products.displayedSnapshotKey]);
 useEffect(()=>{void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);const sub=AccessibilityInfo.addEventListener('reduceMotionChanged',setReduced);return()=>sub.remove();},[]);
 useEffect(()=>{const id=progress.addListener(({value})=>{progressValue.current=value;setFrontProducts(value>=.5);});return()=>progress.removeListener(id);},[progress]);
 useEffect(()=>{animatePanel(panel);return()=>animation.current?.stop();},[panel,animatePanel]);
 useFocusEffect(useCallback(()=>{if(Platform.OS==='web'||invalidFilters)return;const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(panel){settlePanel(false);return true;}return false;});return()=>sub.remove();},[panel,settlePanel,invalidFilters]));
 function chooseBusiness(shop:MapShop){if(!mapReady)return;map.current?.focus(shop);setSelected(shop);}
 function saveReturn(ids=nearbyIds,position=pickerPosition){const [longitude,latitude]=camera.current.center;rememberMapReturnSession(API,businessScope,{ids,page:position.page,anchor:position.anchor,camera:{center:[((longitude+180)%360+360)%360-180,latitude],zoom:Math.max(1,Math.min(MAP_MAX_ZOOM,camera.current.zoom+(Platform.OS==='web'?0:1)))}});}
 function rememberView(view:MapViewpoint){if(!mapRouteFocused.current)return;camera.current=view;if(mapReady)saveReturn(previousBusinessScope.current===businessScope?nearbyIds:[],previousBusinessScope.current===businessScope?pickerPosition:{page:0,anchor:null});}
 function rememberPosition(position:MapGroupPosition){if(!mapReady)return;setPickerPosition(position);saveReturn(nearbyIds,position);}
 function openGroup(members:MapShop[]){if(!mapReady)return;const ids=[...new Set(members.map(shop=>shop.id))].sort((a,b)=>a-b);if(!currentGroupMembers(currentMapIndex,shops,ids,camera.current.zoom+(Platform.OS==='web'?0:1)).length)return;if(Platform.OS==='web')groupTrigger.current=document.activeElement as HTMLElement|null;setSelected(null);setNearbyIds(ids);setPickerPosition({page:0,anchor:null});saveReturn(ids,{page:0,anchor:null});}
 function closeGroup(){const ids=nearbyIds.join(',');setSelected(null);setNearbyIds([]);setPickerPosition({page:0,anchor:null});saveReturn([],{page:0,anchor:null});if(Platform.OS==='web')requestAnimationFrame(()=>requestAnimationFrame(()=>{const trigger=groupTrigger.current;if(trigger?.isConnected)trigger.focus?.();else document.querySelector<HTMLElement>(`[data-map-group-ids="${ids}"] [role="button"]`)?.focus();}));}
 function loadMore(){if(panel&&!products.moreError)products.loadMore();}
 const compactDeck=stageHeight<MARKET_DECK.compactHeight||fontScale>MARKET_DECK.compactTextScale,cardHeight=Math.max(1,stageHeight-(compactDeck?16:22));
 const drawerWidth=Math.max(1,stageWidth-2*MARKET_DECK.inset),frames=marketDeckFrames(stageWidth,compactDeck?8:MARKET_DECK.gap);
 const deckTransform=(frame:typeof frames.map)=>[{translateX:progress.interpolate({inputRange:MARKET_DECK_STOPS,outputRange:frame.x})},{translateY:progress.interpolate({inputRange:MARKET_DECK_STOPS,outputRange:frame.y})},{scaleX:progress.interpolate({inputRange:MARKET_DECK_STOPS,outputRange:frame.scale})},{rotate:progress.interpolate({inputRange:MARKET_DECK_STOPS,outputRange:frame.rotate.map(v=>v+'deg')})}];
 const items=blocked.ready?(products.batch?.items||[]).filter(i=>i.kind==='product'):[];
 const narrowShortMap=cardHeight<180&&stageWidth<600;
 const mapDockBottom=panel?24:Math.max(24,attributionHeight+7);
 const largeText=fontScale>MARKET_DECK.compactTextScale&&width<540;
 const toolbarSwitch=switchInToolbar||cardHeight<136;
 const viewSelector=(
   <View testID="market-view-selector" accessibilityRole="tablist" accessibilityLabel={t('Search for')} {...handleGesture.panHandlers} style={[m.modeSwitch,!toolbarSwitch&&m.bottomSwitch,width<=540&&toolbarSwitch&&{maxWidth:"55%"},!toolbarSwitch&&{width:Math.min(248,width<540?width-104:width-32)},largeText&&{maxWidth:"100%"},Platform.OS==='web'&&{touchAction:'pan-y'}]}>
    <Animated.View aria-hidden style={[m.swipeFill,{transform:[{scaleX:swipeFill}],transformOrigin:panel?'left center':'right center'}]}/>
    {[{products:false,label:'Showrooms'},{products:true,label:'Products'}].map(mode=>{
      const selected=panel===mode.products;
      const select=()=>{if(!dragged.current)settlePanel(mode.products);dragged.current=false;};
      return <Pressable key={mode.label} accessibilityRole="tab" accessibilityLabel={t(mode.label)} accessibilityState={{selected}} aria-selected={selected}
        onPressIn={()=>{dragged.current=false;}} onPress={select} style={[m.modeButton,width<=360&&m.narrowMode,selected&&m.activeMode]}>
        {!selected&&mode.products&&width>360&&<Icon name="back" size={14} color={colors.brand}/>}
        <Text style={m.modeText}>{t(mode.label)}</Text>
        {!selected&&(!mode.products||width<=360)&&<Icon name={mode.products?"back":"arrow-right"} size={14} color={colors.brand}/>}
      </Pressable>;
    })}
   </View>
 );
 if(invalidFilters)return <Screen><View accessibilityRole="alert" style={{padding:16,gap:12}}><Copy>{t('Check your search filters.')}</Copy><Button label={t('Clear filters')} onPress={()=>router.replace('/?view=map')}/></View></Screen>;
 return <Screen scroll={false}>
  <Text accessibilityRole="header" style={m.programmaticTitle}>{t('AfricMade Showrooms')}</Text>
  {viewportHeight>480&&<View testID="market-introduction" style={m.intro}>
   <Text accessibilityRole="header" style={m.introTitle}>{t(MARKET_COMPACT_COPY.title)}</Text>
  </View>}
  <View testID="market-toolbar" style={[m.controlRow,largeText&&{flexWrap:"wrap"}]}>
   {toolbarSwitch&&viewSelector}
   <View style={[m.searchTools,largeText&&{flexBasis:"100%"}]}><MarketSearchControls exampleVisibility={exampleVisibility} switchPosition={{inToolbar:switchInToolbar,setInToolbar:saveSwitchPosition}} active={focused} optionsCurrent={panel?products.snapshotCurrent:businesses.snapshotCurrent} scope={panel?'products':'businesses'} value={panel?productSearch:businessSearch} onChange={panel?setProductSearch:setBusinessSearch} metadata={(panel?productData:businessData)||null}/></View>
  </View>
  {Boolean(panel?products.error:businesses.error)&&<Status error={panel?products.error:businesses.error} retry={panel?products.retry:businesses.retry}/>}{panel&&products.updatesAvailable&&<Button label={t('Refresh')} onPress={products.retry}/>}
  <View testID="market-stage" style={m.stage} onLayout={e=>{setStageHeight(e.nativeEvent.layout.height);if(e.nativeEvent.layout.width>0)setStageWidth(e.nativeEvent.layout.width);}}>
   <Animated.View testID="market-map-panel" aria-hidden={panel} {...(Platform.OS==='web'?{inert:panel}:{})} accessibilityElementsHidden={panel} importantForAccessibility={panel?'no-hide-descendants':'auto'} style={[m.mapPanel,{pointerEvents:panel||swapping?'none':'auto',top:compactDeck?4:8,bottom:compactDeck?12:14,width:drawerWidth,zIndex:frontProducts?1:8,transform:deckTransform(frames.map)}]}>
    <MarketMap ref={map} height={cardHeight} shops={shops} groupCapacity={groupCapacity} onSelect={chooseBusiness} groups={blocked.ready?businessData?.nearbyGroups:[]} selectedId={selectedShop?.id} onGroup={openGroup} onZoomChange={setMapZoom} initialView={camera.current} onViewChange={rememberView}/>
    {!panel&&businesses.loading&&<View testID="map-updating" style={[m.updating,stageHeight<180&&{left:'auto',right:12}]}><Status refreshing/></View>}
    <View testID="map-tools" style={[m.mapTools,cardHeight<380&&{flexDirection:'row'},cardHeight<180&&{left:12,right:'auto',top:4}]}><IconButton touchSize={48} label={t('Zoom in')} icon="plus" disabled={mapZoom>=(Platform.OS==='web'?MAP_MAX_ZOOM:MAP_NATIVE_MAX_ZOOM)} onPress={()=>map.current?.zoom(1)}/><IconButton touchSize={48} label={t('Zoom out')} icon="minus" disabled={mapZoom<=1} onPress={()=>map.current?.zoom(-1)}/><IconButton touchSize={48} label={t('Reset map')} icon="target" onPress={()=>map.current?.reset()}/></View>
    {!businesses.loading&&!businesses.error&&shops.length===0&&<View accessibilityRole="summary" style={m.mapHint}><Text style={m.small}>{t('No businesses with public map locations match these filters.')}</Text><Pressable accessibilityRole="button" onPress={()=>settlePanel(true)} style={m.mapHintAction}><Text style={m.mapHintActionText}>{t('Browse product listings')}</Text></Pressable></View>}
    {(businessData?.total||0)>shops.length&&<View style={[m.mapLimit,{bottom:mapDockBottom+12}]}><Text style={m.small}>{t('Showing {count} businesses. Search or filter to see more.',{count:shops.length})}</Text></View>}
    <Pressable testID="market-map-attribution" accessibilityRole="link" onLayout={event=>setAttributionHeight(Math.max(19,Math.ceil(event.nativeEvent.layout.height)))} onPress={()=>void openLink('https://www.openstreetmap.org/copyright')} hitSlop={{top:2,bottom:2,left:3,right:3}} style={[m.attribution,{maxWidth:narrowShortMap&&!hasInquiry?Math.max(100,width-190):Math.min(240,width-(hasInquiry?96:10))},narrowShortMap&&!hasInquiry&&{left:'auto',right:5}]}><Text style={m.attributionText}>© {t('OpenStreetMap contributors')}</Text></Pressable>
    {panel&&!swapping&&<View style={[m.rearSurface,{backgroundColor:'#dfe9e8'}]}/>}
   </Animated.View>
   <Animated.View testID="search-drawer" aria-hidden={!panel} {...(Platform.OS==='web'?{inert:!panel}:{})} accessibilityElementsHidden={!panel} importantForAccessibility={panel?'auto':'no-hide-descendants'} style={[m.drawer,{pointerEvents:!panel||swapping?'none':'auto',top:compactDeck?4:8,bottom:compactDeck?12:14,zIndex:frontProducts?8:1,width:drawerWidth,transform:deckTransform(frames.products)}]}>
    <View testID="product-feed-heading" style={[m.productsHeader,compactDeck&&!products.updating&&{display:'none'}]}><Text accessibilityRole="header" style={{fontSize:16,fontWeight:'700',color:colors.ink}}>{t('Products')}</Text>{panel&&products.updating&&<View style={{flex:1,minWidth:0}}><Status refreshing/></View>}</View>
    <FlatList ref={results} testID="product-feed" accessibilityLabel={t('Products')} data={items} keyExtractor={item=>String(item.id)} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:12,gap:12,paddingBottom:Math.max(toolbarSwitch?36:88,hasInquiry?inquiryInset+20:0)}} initialNumToRender={6} windowSize={5} maxToRenderPerBatch={6} onEndReached={loadMore} onEndReachedThreshold={0.3}

     ListEmptyComponent={products.initialLoading?<ResourceSkeleton variant="search"/>:!products.loading&&!products.error?<View style={{paddingVertical:24,gap:10}}><Copy big>{t('No matches found')}</Copy><Copy muted>{t('Try another product, category or city.')}</Copy></View>:null}
     renderItem={({item})=><View testID={`market-product-${item.id}`} style={m.result}><Pressable accessibilityRole="button" accessibilityLabel={item.name} accessibilityHint={item.isDemo?t("Example"):undefined} onPress={()=>router.push({pathname:'/product',params:{handle:item.handle,id:item.id}})} style={m.resultProduct}><View style={{width:78}}><Photo refPath={item.image} height={98}/></View><View style={{flex:1,gap:5,paddingVertical:7}}><Text numberOfLines={2} style={m.resultName}>{item.name}</Text>{item.isDemo&&<ExampleBadge/>}<ProductSupply kind={item.offeringKind} availability={item.availability}/><Text numberOfLines={2} style={m.small}>{item.description}</Text>{Boolean(item.city?.trim()||item.region?.trim())&&<Text testID={`product-result-location-${item.id}`} numberOfLines={1} style={m.small}>{item.city?.trim()||item.region?.trim()}</Text>}</View></Pressable><Pressable accessibilityRole="link" onPress={()=>router.push({pathname:'/shop/[handle]',params:{handle:item.handle}})} style={m.resultBusiness}><Text style={m.resultBusinessName}>{t('From {business}',{business:item.businessName})}</Text></Pressable>{canInquireForAvailability(item.availability||'')&&<MarketInquiryAdd item={item}/>}</View>}
     ListFooterComponent={<View style={{paddingVertical:10}}><Status refreshing={products.loadingMore} error={products.moreError} retry={products.loadMore}/>{products.hasMore&&!products.loadingMore&&!products.moreError?<Button secondary label={t('Load more')} onPress={products.loadMore}/>:items.length>0&&products.snapshotCurrent&&!products.loading&&!products.error&&!products.hasMore?<Text accessibilityLiveRegion="polite" style={m.small}>{t("You've seen all the results.")}</Text>:null}</View>}/>
    {!panel&&!swapping&&<View style={[m.rearSurface,{backgroundColor:"white"}]}/>}
   </Animated.View>
   {!toolbarSwitch&&<View style={[m.bottomSwitchAnchor,!panel&&width<540&&{bottom:Math.max(54,attributionHeight+30)},width<540&&{left:12,right:88},largeText&&{bottom:76}]}>{viewSelector}</View>}
  </View>
  {nearby.length>0&&<MapGroupPicker visible={focused&&mapReady&&!selectedShop} shops={nearby} initialPage={pickerPosition.page} initialAnchor={pickerPosition.anchor} onPositionChange={rememberPosition} onClose={closeGroup} onSelect={shop=>{if(mapReady){rememberPosition({...pickerPosition,anchor:shop.id});setSelected(shop);}}}/>}
  <Sheet visible={focused&&Boolean(selectedShop)} title={t('Business')} onClose={()=>nearbyIds.length?closeGroup():setSelected(null)}>{selectedShop&&<>{nearby.length>0&&<Button secondary label={t('Back to businesses')} onPress={()=>setSelected(null)}/>}<Copy big>{selectedShop.name}</Copy>{selectedShop.isDemo?<ExampleBadge/>:<Copy>{hasProducerMapBadge(selectedShop)?'✓ ':''}{t(producerMapLabel(selectedShop))}</Copy>}{Boolean(selectedLocation)&&<Copy muted>{selectedLocation}</Copy>}<Photo refPath={selectedShop.heroImagePath} height={180}/><Copy>{selectedShop.description}</Copy><Button label={t('Explore this business')} onPress={()=>{const handle=selectedShop.handle;saveReturn();setSelected(null);router.push({pathname:'/shop/[handle]',params:{handle}});}}/></>}</Sheet>
 </Screen>;
}
const m=StyleSheet.create({
 programmaticTitle:{position:'absolute',width:1,height:1,overflow:'hidden',color:'transparent'},
 intro:{paddingHorizontal:10,paddingTop:4,paddingBottom:5,backgroundColor:'white'},
 introTitle:{fontSize:16,lineHeight:21,fontWeight:'800',color:colors.ink},
 controlRow:{flexDirection:'row',alignItems:'center',gap:6,paddingHorizontal:8,paddingTop:4,paddingBottom:6,backgroundColor:'white'},
 searchTools:{flex:1,minWidth:0},
 modeSwitch:{maxWidth:'43%',flexDirection:'row',gap:6,padding:2,overflow:'hidden',borderWidth:1,borderColor:colors.line,borderRadius:12,backgroundColor:'#edf2ef'},
 modeButton:{flexGrow:1,flexShrink:1,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:4,minWidth:44,minHeight:44,paddingHorizontal:6,paddingVertical:3,borderRadius:9},
 narrowMode:{flexDirection:'column',gap:2,paddingHorizontal:6},
 bottomSwitchAnchor:{position:'absolute',left:0,right:0,bottom:34,zIndex:16,alignItems:'center',pointerEvents:'box-none'},
 bottomSwitch:{maxWidth:'100%',backgroundColor:'#edf2ef',boxShadow:'0 3px 14px #20353726'},
 activeMode:{backgroundColor:'white'},
 modeText:{minWidth:0,fontSize:12,fontWeight:'700',color:colors.ink,flexShrink:1,textAlign:'center'},
 updating:{pointerEvents:'none',position:'absolute',top:12,left:12,backgroundColor:'white',padding:6,borderRadius:5},
 mapPanel:{borderRadius:16,borderWidth:1,borderColor:colors.line,boxShadow:'0 6px 18px #20353720',position:'absolute',left:MARKET_DECK.inset,top:8,bottom:14,overflow:'hidden',backgroundColor:'#dfe9e8'},
 mapTools:{position:'absolute',right:12,top:12,gap:7},mapHint:{position:'absolute',top:12,left:12,right:70,backgroundColor:'#fffffff5',padding:10,borderRadius:10,borderWidth:1,borderColor:colors.line,gap:7},mapHintAction:{alignSelf:'flex-start',minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:8,backgroundColor:colors.brand},mapHintActionText:{color:'white',fontWeight:'700',fontSize:12},mapLimit:{position:'absolute',left:12,bottom:100,right:65,padding:8,borderRadius:8,backgroundColor:'white'},
 drawer:{position:'absolute',left:MARKET_DECK.inset,top:8,bottom:14,overflow:'hidden',backgroundColor:'white',borderWidth:1,borderRadius:16,borderColor:colors.line,boxShadow:'0 6px 18px #20353720'},
 rearSurface:{position:"absolute",top:0,right:0,bottom:0,left:0,zIndex:20,pointerEvents:"none"},
 swipeFill:{position:"absolute",zIndex:2,right:2,bottom:2,left:2,height:3,borderRadius:4,backgroundColor:colors.brand,pointerEvents:'none'},
 productsHeader:{minHeight:44,paddingHorizontal:12,paddingVertical:8,flexDirection:'row',alignItems:'center',gap:8},
 buying:{position:'absolute',zIndex:14},
 attribution:{position:'absolute',zIndex:12,left:5,bottom:0,paddingHorizontal:4,paddingVertical:1,borderRadius:3,backgroundColor:'#fffffff0'},
 attributionText:{fontSize:11,lineHeight:15,color:colors.ink},
  stage: {
    flex: 1,
    minHeight: 0,
    backgroundColor: "#dfe9e8",
    overflow: "hidden",
  },
  small: { fontSize: 12, lineHeight: 17, color: colors.muted },
  count: { fontSize: 12, color: colors.muted, paddingTop: 4 },
  resultProduct: { flexDirection: "row", gap: 10, paddingRight: 8 },
  resultBusiness: { marginLeft: 88, minHeight: 48, justifyContent: "center", paddingVertical: 4, paddingRight: 8 },
  resultBusinessName: { color: colors.brand, fontSize: 12, lineHeight: 18, fontWeight: "700", textDecorationLine: "underline" },
  result: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    overflow: "hidden",
    minHeight: 94,
  },
  resultName: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "700",
    color: colors.ink,
  },
});
