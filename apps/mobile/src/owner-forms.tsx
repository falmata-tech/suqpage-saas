import {businessHandleMessage} from '../../../lib/business-handle-messages';
import ChoiceField from './ChoiceField';
import {productEditorPanels,type ProductEditorPanel} from '../../../lib/workspace-task-hierarchy';
import { SUPPLY_UNITS } from "../../../lib/offering-terms";
import {OWNER_PAGE_TASKS,type OwnerPageTask} from '../../../lib/owner-page-tasks';
import {publicContactFields} from '../../../lib/business-profile-contacts';
import {Sheet} from "./chrome";
import ProductSupply from './ProductSupply';
import {visibleCatalogProduct} from './catalog-products';
import {isActiveProductKind} from '../../../lib/offerings';
import {File as PickedFile} from 'expo-file-system';
import {appendPickedImage,readPickedImages} from './image-upload';
import CitySelector from './CitySelector';
import CountrySelector from './CountrySelector';
import OwnerLocationPicker from './OwnerLocationPicker';
import LocationVisibilityChoices from './LocationVisibilityChoices';
import type {KnownPlace} from '../../../lib/place-search';
import { HandleInput } from "./owner-handle";
import StorefrontAccentPicker from "./StorefrontAccentPicker";
import { ShowroomContent } from "./ShowroomContent";
import {useOwnerEditGuard} from './owner-edit-navigation';
import OwnerEditConfirmation from './OwnerEditConfirmation';
import ResourceLoading from './ResourceLoading';
import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, ScrollView, Platform,Pressable,Text,BackHandler } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Crypto from "expo-crypto";
import * as ImagePicker from "expo-image-picker";
import type { OwnerHome, Profile, Media, Offering } from "@africmade/contracts";
import { useApp, useLoad, request, auth, API } from "./runtime";
import {
  Copy,
  Icon,
  colors,
  Card,
  Field,
  Button,
  Chip,
  Photo,
  Status,
  s,
  useOpenLink,
} from "./ui";
export function useAction() {
  const flight = useRef(false);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  return {
    busy,
    error,
    notice,
    isBusy: () => flight.current,
    run: async (fn: () => Promise<void | false>, message = "Saved") => {
      if (flight.current) return;
      flight.current = true;
      setBusy(true);
      setError("");
      setNotice("");
      try {
        const result = await fn();
        if (result !== false) setNotice(message);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Please try again.");
      } finally {
        flight.current = false;
        setBusy(false);
      }
    },
  };
}
export function ActionStatus({
  state,
}: {
  state: ReturnType<typeof useAction>;
}) {
  const { t } = useApp();
  return (
    <>
      <Status loading={state.busy} error={businessHandleMessage(state.error)} />
      {Boolean(state.notice) && <Copy>{t(state.notice)}</Copy>}
    </>
  );
}
export async function addAsset(
  form: FormData,
  field: string,
  asset: ImagePicker.ImagePickerAsset,
) {
  await appendPickedImage(form,field,asset,async uri=>{
    if(Platform.OS==='web')return (await fetch(uri)).blob();
    if(!/^(?:file|content):\/\//.test(uri))throw new Error('Choose a JPG, PNG or WebP photo under 5 MB.');
    return new PickedFile(uri);
  });
}
export async function pickImages(multiple = false) {
  // The system picker grants access only to the selected photos.
  return readPickedImages(() => ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: multiple,
    selectionLimit: 8,
    quality: 0.8,
  }));
}
export function Setup() {
  const openLink = useOpenLink();
  const { t, ownerRequest, session } = useApp(),
    action = useAction();
  const [selectedPlace,setSelectedPlace]=useState<KnownPlace|null>(null),[countryCode,setCountryCode]=useState("");
  const [locationMode,setLocationMode]=useState<'area'|'storefront'>('area'),[point,setPoint]=useState<{latitude:number;longitude:number}|null>(null);
  const [name, setName] = useState(""),
    [phone, setPhone] = useState(""),
    [business, setBusiness] = useState(""),
    [handle, setHandle] = useState(""),
    [handleReady, setHandleReady] = useState(false),
    [handleRevision, setHandleRevision] = useState(0),
    [category, setCategory] = useState(""),
    [consent, setConsent] = useState(false),
    [key] = useState(() => Crypto.randomUUID());
  const categories = useLoad(() =>
    request<{ categories: { key: string; label: string }[] }>("categories"),
  );
  return (
    <>
      <Copy big>{t("Account setup")}</Copy>
      <Copy muted>{t("Verified email")}</Copy>
      <Copy>{session?.user.email || ""}</Copy>
      <Field label={t("Your name")} value={name} onChangeText={setName} />
      <Field
        label={t("Account phone")}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      <Field
        label={t("Business name")}
        value={business}
        onChangeText={setBusiness}
      />
      <CountrySelector value={countryCode} onChange={value=>{setCountryCode(value);setSelectedPlace(null);setPoint(null);}}/>
      <CitySelector key={countryCode} countryCode={countryCode} onSelect={place=>{setSelectedPlace(place);setPoint(null);}}/>
      {selectedPlace ? <>
        <LocationVisibilityChoices value={locationMode} t={t} onChange={next=>{setLocationMode(next);if(next==='area')setPoint(null);}}/>
        {locationMode==='storefront' ? <OwnerLocationPicker key={selectedPlace.id} city={selectedPlace} point={point} disabled={action.busy} t={t} onChange={setPoint}/> : null}
      </> : null}
      <HandleInput value={handle} onChange={setHandle} onReady={setHandleReady} refreshKey={handleRevision} />
      <Copy>{t("Category")}</Copy>
      <ResourceLoading load={categories} variant="row"/>
      <View style={s.wrap}>
        {categories.data?.categories.map((c) => (
          <Chip
            key={c.key}
            label={t(c.label)}
            selected={category === c.key}
            onPress={() => setCategory(c.key)}
          />
        ))}
      </View>
      <Chip
        label={t("I agree to the Terms and Privacy Policy")}
        selected={consent}
        onPress={() => setConsent(!consent)}
      />
      <View style={s.row}>
        <Button
          secondary
          label={t("Terms")}
          onPress={() => void openLink(API + "/terms")}
        />
        <Button
          secondary
          label={t("Privacy")}
          onPress={() => void openLink(API + "/privacy")}
        />
      </View>
      <ActionStatus state={action} />
      <Button
        disabled={
          action.busy || !consent || !category || !name || !phone || !business || !handleReady || !selectedPlace || (locationMode==='storefront'&&!point)
        }
        label={t("Create your business page")}
        onPress={() => {
          const chosenPlace=selectedPlace;
          if(!chosenPlace)return;
          void action.run(async () => {
            try { await ownerRequest("signup", {
              name,
              phone,
              businessName: business,
              handle,
              businessCategory: category,
              placeId:chosenPlace.id,
              countryCode,
              ...(locationMode==='storefront'&&point?{latitude:point.latitude,longitude:point.longitude}:{}),
              consent,
              idempotencyKey: key,
            }); } catch (error) {
              // A lost response may have committed. Check the verified actor
              // before asking them to choose a different handle and resubmit.
              const status = await ownerRequest<{ setupRequired: boolean }>("session").catch(() => null);
              if (!status || status.setupRequired !== false) {
                setHandleReady(false); setHandleRevision(v => v + 1); throw error;
              }
            }
            router.replace({
              pathname: "/owner/[section]",
              params: { section: "page", view: "preview" },
            });
          }, "Your page is ready to edit");
        }}
      />
    </>
  );
}
export function PageEditor({
  home, reload, initialPreview = false, initialTask = 'about', onSaved, onCancel,backLabel='Back to your showroom',
}: {
  home: OwnerHome; reload: () => void; initialPreview?: boolean;
  initialTask?: OwnerPageTask; onSaved?: () => void; onCancel?: () => void;backLabel?:'Back to account'|'Back to your showroom';
}) {
  const {t,ownerRequest}=useApp(),action=useAction(),flight=useRef(false);
  const fallback:Profile={template:'profile-v1',coverStyle:'blended',introduction:'',about:home.shop.about,heroImage:home.shop.cover,videoUrl:home.shop.videoUrl,accentColor:home.shop.accentColor,contacts:home.shop.contacts};
  const initial=home.draft?.content||fallback;
  const [content,setContent]=useState<Profile>(initial),[savedContent,setSavedContent]=useState<Profile>(initial);
  const [version,setVersion]=useState(home.draft?.version),[preview,setPreview]=useState(initialPreview||initialTask==='color');
  const [task,setTask]=useState<OwnerPageTask>(initialTask),[colorOpen,setColorOpen]=useState(initialTask==='color');
  const dirty=JSON.stringify(content)!==JSON.stringify(savedContent),unsaved=dirty;
  const signature=JSON.stringify(content);
  const guard=useOwnerEditGuard({dirty:unsaved,signature,busy:action.busy,isBusy:action.isBusy,discard:()=>setContent(savedContent)});
  const [publicationReview,setPublicationReview]=useState<{version:number;revision:number;issues:OwnerHome['issues']}|null>(null);
  useEffect(()=>{setTask(initialTask);setPreview(initialPreview||initialTask==='color');setColorOpen(initialTask==='color');},[initialTask,initialPreview]);
  const update=(key:keyof Profile,value:unknown)=>{guard.changed();setContent(current=>({...current,[key]:value}));};
  function run(fn:()=>Promise<void|false>,message='Saved'){
    if(flight.current)return;flight.current=true;
    void action.run(async()=>{try{return await fn();}finally{flight.current=false;}},message);
  }
  async function saveContent(){
    const saved=await ownerRequest<{version:number}>('owner/page',{action:version?'save':'start',version,content});
    setVersion(saved.version);setSavedContent(content);return saved.version;
  }
  async function saveTask(){
    const checkpoint=guard.checkpoint();
    await saveContent();
    guard.complete(onSaved,signature,checkpoint);
  }
  async function reviewPublication(){
    let reviewVersion=version;
    if(dirty||!version)reviewVersion=await saveContent();
    const current=await ownerRequest<OwnerHome>('owner/home');
    if(current.shop.status!=='draft'||!current.draft){reload();return;}
    if(reviewVersion&&current.draft.version!==reviewVersion){setContent(current.draft.content);setSavedContent(current.draft.content);setVersion(current.draft.version);throw Error('The draft has changed. Reload and review it before publishing.');}
    setVersion(current.draft.version);
    setPublicationReview({version:current.draft.version,revision:current.publicationRevision,issues:current.issues});
  }
  function switchTask(next:OwnerPageTask){
    setTask(next);setPreview(next==='color');setColorOpen(next==='color');
    router.setParams({view:next});
  }
  function openMissing(label:string){
    setPublicationReview(null);
    if(label==='Review your products')router.push({pathname:'/owner/[section]',params:{section:'products'}});
    else if(label==='Choose your business location')router.push({pathname:'/owner/[section]',params:{section:'business'}});
    else switchTask(label==='Add your real contact details'?'contacts':'about');
  }
  function cancel(){guard.requestLeave(()=>onCancel?.());}
  const showEstimatedVisits=content.showEstimatedVisits===true;
  const title=preview&&task!=='color'?'Your showroom':OWNER_PAGE_TASKS.find(item=>item.key===task)!.label;
  const taskActions=<View style={{flexDirection:'row',alignItems:'stretch',gap:10,flexWrap:'wrap'}}>{(!preview||task==='color'||unsaved)&&<View style={{flex:1,minWidth:120}}><Button label={t('Save changes')} wrapLabel disabled={action.busy} onPress={()=>run(saveTask)}/></View>}<View style={{flex:1,minWidth:120}}><Button secondary label={t('Cancel')} wrapLabel disabled={action.busy} onPress={cancel}/></View></View>;
  return <>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap'}}>
      <Pressable accessibilityRole="button" accessibilityLabel={t(backLabel)} disabled={action.busy} onPress={cancel} style={{minHeight:48,minWidth:120,flex:1,flexDirection:'row',alignItems:'center',gap:6,paddingVertical:8,opacity:action.busy ? 0.45 : 1}}><Icon name="back" size={18} color={colors.brand}/><Text style={{color:colors.brand,fontSize:14,lineHeight:20,fontWeight:'600',flexShrink:1}}>{t(backLabel)}</Text></Pressable>
      {!preview&&<Pressable accessibilityRole="button" accessibilityLabel={t('Preview')} disabled={action.busy} onPress={()=>setPreview(true)} style={{minHeight:48,minWidth:84,maxWidth:'45%',paddingVertical:8,paddingHorizontal:10,justifyContent:'center',opacity:action.busy ? 0.45 : 1}}><Text style={{color:colors.brand,fontSize:14,lineHeight:20,fontWeight:'600',flexShrink:1,textAlign:'right'}}>{t('Preview')}</Text></Pressable>}
    </View>
    <Copy big heading>{t(title)}</Copy>
    <ActionStatus state={action}/>
    <Copy muted>{t(unsaved?'Unsaved changes':home.shop.status==='active'?'Your showroom is live':'Private until you publish')}</Copy>
    {preview?<>
      <View style={s.row}><View style={{flex:1}}><Button secondary label={t('Edit')} disabled={action.busy} onPress={()=>{setPreview(false);if(task==='color')switchTask('about');}}/></View>{task!=='color'&&home.shop.status==='draft'&&<View style={{flex:1}}><Button label={t('Publish')} disabled={action.busy} onPress={()=>run(reviewPublication,'')}/></View>}</View>
      {task==='color'&&<Button secondary label={t('Showroom color')} disabled={action.busy} onPress={()=>setColorOpen(true)}/>}
      {colorOpen&&<StorefrontAccentPicker value={content.accentColor||''} onChange={value=>update('accentColor',value)} disabled={action.busy} onClose={()=>setColorOpen(false)}/>}
      {taskActions}
      <ShowroomContent preview shop={{
        ...home.shop,
        about: content.about || content.introduction,
        cover: content.heroImage,
        videoUrl: content.videoUrl,
        accentColor: content.accentColor,
        contacts: content.contacts || home.shop.contacts,
        products: home.shop.products.filter(visibleCatalogProduct),
        showroomFacts: {
          ...home.shop.showroomFacts,
          productionCapacity: content.productionCapacity,
          estimatedVisits30Days: content.showEstimatedVisits ? home.shop.showroomFacts?.estimatedVisits30Days : undefined,
        },
      }}/>
    </>:<>
      {task==='about'&&<Card><Field label={t('About the business')} hideLabel multiline value={content.about||content.introduction} maxLength={3000} editable={!action.busy} onChangeText={value=>{guard.changed();setContent(current=>({...current,introduction:'',about:value}));}}/><Copy muted>{t('Tell visitors what makes your shop and products worth exploring.')}</Copy>
        <Field label={t('Production capacity')} multiline maxLength={300} editable={!action.busy} value={content.productionCapacity ?? ''} onChangeText={value=>update('productionCapacity',value)}/>
        <Pressable accessibilityRole="checkbox" accessibilityLabel={t('Show estimated visits publicly')} aria-checked={showEstimatedVisits}
          accessibilityState={{checked:showEstimatedVisits,disabled:action.busy}} disabled={action.busy}
          onPress={()=>update('showEstimatedVisits',!showEstimatedVisits)} style={[s.row,{minHeight:48,alignItems:'center'}]}>
          <View style={{width:22,height:22,borderWidth:1,borderColor:showEstimatedVisits?colors.brand:colors.muted,borderRadius:5,
            alignItems:'center',justifyContent:'center',backgroundColor:showEstimatedVisits?colors.soft:colors.white}}>
            {showEstimatedVisits&&<Icon name="check" size={16} color={colors.brand}/>}
          </View>
          <Text style={{flex:1,color:colors.ink,fontSize:14,fontWeight:'600'}}>{t('Show estimated visits publicly')}</Text>
        </Pressable>
      </Card>}
      {task==='video'&&<Card><Copy muted>{t('TikTok, YouTube, Facebook videos or Instagram Reels')}</Copy><Field label={t('Showroom video')} hideLabel placeholder={t('Video link')} value={content.videoUrl} maxLength={500} editable={!action.busy} onChangeText={value=>update('videoUrl',value)} autoCapitalize="none"/></Card>}
      {task==='cover'&&<Card><Photo refPath={content.heroImage} height={210} privateImage/><Button secondary label={t('Choose cover photo')} disabled={action.busy} onPress={()=>run(async()=>{const picked=await pickImages();if(!picked.length)return false;const form=new FormData();await addAsset(form,'file',picked[0]);const result=await ownerRequest<{ref:string}>('owner/cover',undefined,form);update('heroImage',result.ref);},'Photo ready. Save your page to apply it.')}/></Card>}
      {task==='contacts'&&[
        {label:'Social accounts',fields:publicContactFields.filter(field=>['whatsapp','telegram','tiktok','instagram','facebook'].includes(field.key))},
        {label:'Business contacts',fields:publicContactFields.filter(field=>['phone','email','website'].includes(field.key))},
      ].map(group=><Card key={group.label}><Copy heading>{t(group.label)}</Copy>{group.fields.map(field=><Field key={field.key} label={t(field.label)} value={content.contacts?.[field.key]||''} maxLength={500} editable={!action.busy} autoCapitalize="none" keyboardType={field.type==='tel'?'phone-pad':field.type==='email'?'email-address':'default'} onChangeText={value=>{guard.changed();setContent(current=>({...current,contacts:{...current.contacts,[field.key]:value}}));}}/>)}</Card>)}
    </>}
    {!preview&&taskActions}
    {publicationReview&&<Sheet visible title={t('Publish showroom')} onClose={()=>{if(!action.busy)setPublicationReview(null);}}><ActionStatus state={action}/><Copy muted>{t('Your page and listed products will be visible to customers. You can update them any time.')}</Copy>{publicationReview.issues.map(issue=><Button key={issue.label} secondary label={t(issue.label)} onPress={()=>openMissing(issue.label)}/>)}<Button label={t('Publish showroom')} disabled={action.busy||publicationReview.issues.length>0} onPress={()=>run(async()=>{const checkpoint=guard.checkpoint();await ownerRequest('owner/publish',{version:publicationReview.version,revision:publicationReview.revision});setPublicationReview(null);guard.complete(onSaved||reload,signature,checkpoint);},'Your showroom is live')}/><Button secondary label={t('Cancel')} disabled={action.busy} onPress={()=>setPublicationReview(null)}/></Sheet>}
    <OwnerEditConfirmation guard={guard}/>
  </>;
}
export function ProductEditor({
  home,
  id,
  onSaved,
  onCancel,
}: {
  home: OwnerHome;
  id?: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { t, ownerRequest } = useApp(),
    action = useAction();
  const [panel,setPanel]=useState<ProductEditorPanel|'overview'>(id?'overview':'details');
  const scroll=useRef<ScrollView>(null), heading=useRef<React.ElementRef<typeof Text>>(null);
  const changePanel=useCallback((next:ProductEditorPanel|'overview')=>{setPanel(next);scroll.current?.scrollTo({y:0,animated:false});if(Platform.OS==='web')requestAnimationFrame(()=>heading.current?.focus());},[]);
  useFocusEffect(useCallback(()=>{
    if(Platform.OS==='web'||panel==='overview')return;
    const subscription=BackHandler.addEventListener('hardwareBackPress',()=>{changePanel('overview');return true;});
    return ()=>subscription.remove();
  },[panel,changePanel]));
  const product = home.shop.products.find((p) => p.id === Number(id));
  const [name, setName] = useState(product?.name || ""),
    [description, setDescription] = useState(product?.description || ""),
    [price, setPrice] = useState(
      product?.priceMinor === null || product?.priceMinor === undefined
        ? ""
        : String(product.priceMinor / 100),
    ),
    [kind, setKind] = useState(product?.kind==='service'?"":product?.kind || "standard_product"),
    [orderScope, setOrderScope] = useState(product?.orderScope || "unspecified"),
    [supplyUnit, setSupplyUnit] = useState(product?.supplyUnit || ''),
    [minimumOrderQuantity, setMinimumOrderQuantity] = useState(String(product?.minimumOrderQuantity ?? '')),
    [maximumOrderQuantity, setMaximumOrderQuantity] = useState(String(product?.maximumOrderQuantity ?? '')),
    [priceQuantity, setPriceQuantity] = useState(String(product?.priceQuantity ?? '')),
    [quantityUnit, setQuantityUnit] = useState(product?.quantityUnit || ""),
    [highlights, setHighlights] = useState((product?.highlights || []).join("\n")),
    [minimumOrderSummary, setMinimumOrderSummary] = useState(product?.minimumOrderSummary || ""),
    [leadTimeSummary, setLeadTimeSummary] = useState(product?.leadTimeSummary || ""),
    [capacitySummary, setCapacitySummary] = useState(product?.capacitySummary || ""),
    [availability, setAvailability] = useState(
      product?.availability || "not_listed",
    ),
    [published, setPublished] = useState(product?.published ?? true),
    [media, setMedia] = useState<Media[]>(product?.media || (home.exampleVideoRef?[{kind:"video",ref:home.exampleVideoRef}]:[])),
    [assets, setAssets] = useState<ImagePicker.ImagePickerAsset[]>([]),
    [video, setVideo] = useState(""),
    [key] = useState(() => Crypto.randomUUID());
  const values={name,description,price,kind,orderScope,quantityUnit,supplyUnit,minimumOrderQuantity,maximumOrderQuantity,priceQuantity,highlights,minimumOrderSummary,leadTimeSummary,capacitySummary,availability,published,media,assets,video};
  const baseline=useRef(values);
  const signature=JSON.stringify(values),guard=useOwnerEditGuard({dirty:signature!==JSON.stringify(baseline.current),signature,busy:action.busy,isBusy:action.isBusy,discard:()=>{
    const saved=baseline.current;setName(saved.name);setDescription(saved.description);setPrice(saved.price);setKind(saved.kind);setOrderScope(saved.orderScope);setQuantityUnit(saved.quantityUnit);setSupplyUnit(saved.supplyUnit);setMinimumOrderQuantity(saved.minimumOrderQuantity);setMaximumOrderQuantity(saved.maximumOrderQuantity);setPriceQuantity(saved.priceQuantity);setHighlights(saved.highlights);setMinimumOrderSummary(saved.minimumOrderSummary);setLeadTimeSummary(saved.leadTimeSummary);setCapacitySummary(saved.capacitySummary);setAvailability(saved.availability);setPublished(saved.published);setMedia(saved.media);setAssets(saved.assets);setVideo(saved.video);
  }});
  const save = () => {
    void action.run(async () => {
      const checkpoint=guard.checkpoint();
      if(!kind){changePanel('details');throw Error('Choose Ready to ship or Made to order before saving.');}
      const value = price.trim() === "" ? null : Number(price);
      if (value !== null && (!Number.isFinite(value) || value < 0)){
        changePanel("pricing");throw Error("Enter a valid price.");
      }
      const form = new FormData();
      form.append(
        "details",
        JSON.stringify({
          name,
          description,
          priceMinor: value === null ? null : Math.round(value * 100),
          ...(isActiveProductKind(kind)?{offeringKind:kind}:{}),
          availability,
          orderScope,
          quantityUnit,
          ...(supplyUnit || product?.supplyUnit ? {orderTerms: {
            supplyUnit,
            minimumOrderQuantity: supplyUnit ? minimumOrderQuantity : '',
            maximumOrderQuantity: supplyUnit ? maximumOrderQuantity : '',
            priceQuantity: supplyUnit && value !== null ? priceQuantity : '',
          }} : {}),
          highlights: highlights.split(/\r?\n/),
          minimumOrderSummary,
          leadTimeSummary,
          capacitySummary,
          isPublished: published,
          expectedContentVersion: home.shop.version,
          idempotencyKey: key,
          media,
        }),
      );
      for (const asset of assets) await addAsset(form, "images", asset);
      try {
        await ownerRequest("owner/products" + (id ? "/" + id : ""), undefined, form);
      } catch (error) {
        if(error instanceof Error && /^Product (name|description) is required\./.test(error.message))changePanel('details');
        throw error;
      }
      baseline.current=values;
      guard.complete(onSaved,signature,checkpoint);
    });
  };
  if (id && !product) return <Copy>{t("Product not found.")}</Copy>;
  return (
    <View style={{flex:1,minHeight:0}}>
      <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.screen}>
      {panel==='overview'?<>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Products')} onPress={()=>guard.requestLeave(onCancel)} style={{minHeight:44,flexDirection:'row',gap:8,alignItems:'center'}}><Icon name="back"/><Copy>{t('Products')}</Copy></Pressable>
        <Text ref={heading} accessibilityRole="header" tabIndex={-1} style={{fontSize:24,fontWeight:'700',color:colors.ink}}>{t(product?'Edit product':'Add product')}</Text>
        {product&&<Card><Copy heading>{name||product.name}</Copy><ProductSupply kind={kind} availability={availability}/></Card>}
        <View style={{borderWidth:1,borderColor:colors.line,borderRadius:12,backgroundColor:'white',overflow:'hidden'}}>{productEditorPanels.map((item,index)=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={t(item.label)} disabled={action.busy} onPress={()=>changePanel(item.id)} style={{minHeight:64,padding:16,borderTopWidth:index?1:0,borderColor:colors.line,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}><Text style={{fontSize:16,lineHeight:23,fontWeight:'600',color:colors.ink,flex:1}}>{t(item.label)}</Text><Icon name="arrow" size={18} color={colors.muted}/></Pressable>)}</View>
      </>:<>
        <Pressable accessibilityRole="button" accessibilityLabel={t('Back to product')} disabled={action.busy} onPress={()=>changePanel('overview')} style={{minHeight:44,flexDirection:'row',gap:8,alignItems:'center'}}><Icon name="back"/><Copy>{t('Back to product')}</Copy></Pressable>
        <Text ref={heading} accessibilityRole="header" tabIndex={-1} style={{fontSize:24,fontWeight:'700',color:colors.ink}}>{t(productEditorPanels.find(item=>item.id===panel)!.label)}</Text>
      </>}
      <View style={{gap:16,display:panel==="details"?"flex":"none"}} accessibilityElementsHidden={panel!=="details"} importantForAccessibility={panel==="details"?"auto":"no-hide-descendants"}>
      <Field label={t("Name")} value={name} onChangeText={value=>{guard.changed();setName(value);}} editable={!action.busy}/>
      <Copy>{t('How is this product supplied?')}</Copy>
      <View style={s.wrap}>
        {[
          ["standard_product", "Ready to ship"],
          ["made_to_order", "Made to order"],
        ].map(([k, label]) => (
          <Chip
            key={k}
            label={t(label)}
            selected={kind === k}
            minHeight={48}
            onPress={() => {if(!action.isBusy()){guard.changed();setKind(k);}}}
          />
        ))}
      </View>
      {!kind&&<Copy muted>{t('Choose Ready to ship or Made to order before saving.')}</Copy>}
      {!!kind && !isActiveProductKind(kind) && <Copy muted>{t('The current supply type is kept unless you choose an option.')}</Copy>}
      <Field
        label={t("Description")}
        value={description}
        onChangeText={value=>{guard.changed();setDescription(value);}}
        multiline
        editable={!action.busy}
      />
      <Field label={t("Highlights")} value={highlights} onChangeText={value=>{guard.changed();setHighlights(value);}} multiline editable={!action.busy} />
      </View>
      <View style={{gap:16,display:panel==="pricing"?"flex":"none"}} accessibilityElementsHidden={panel!=="pricing"} importantForAccessibility={panel==="pricing"?"auto":"no-hide-descendants"}>
      <ChoiceField label={t('Order sizes')} value={orderScope} disabled={action.busy} options={[
        {value:'unspecified',label:t('Ask me about order size')},{value:'single',label:t('Single items')},{value:'bulk',label:t('Bulk orders')},{value:'both',label:t('Single items and bulk orders')},
      ]} onChange={value=>{if(!action.isBusy()){guard.changed();setOrderScope(value as typeof orderScope);}}}/>
      <Field
        label={t("Price in ETB")}
        value={price}
        onChangeText={value=>{guard.changed();setPrice(value);}}
        keyboardType="decimal-pad"
        editable={!action.busy}
      />
      <Field label={t("Price unit")} value={quantityUnit} onChangeText={value=>{guard.changed();setQuantityUnit(value);}} editable={!action.busy} />
      <ChoiceField label={t('Quantity unit')} value={supplyUnit} disabled={action.busy} options={[{value:'',label:t('No unit selected')},...SUPPLY_UNITS.map(([value,label])=>({value,label:t(label)}))]} onChange={value=>{if(!action.isBusy()){guard.changed();setSupplyUnit(value);}}}/>
      {!!supplyUnit && <>
        <Field label={t("Minimum quantity per order")} value={minimumOrderQuantity} keyboardType="number-pad" maxLength={9}
          onChangeText={value=>{guard.changed();setMinimumOrderQuantity(value);}} editable={!action.busy}/>
        <Field label={t("Maximum quantity per order")} value={maximumOrderQuantity} keyboardType="number-pad" maxLength={9}
          onChangeText={value=>{guard.changed();setMaximumOrderQuantity(value);}} editable={!action.busy}/>
        <Copy muted>{t("Publish both quantities to appear in quantity searches.")}</Copy>
        {price.trim()!=='' && <Field label={t("Quantity for this price")} value={priceQuantity} keyboardType="number-pad" maxLength={9}
          onChangeText={value=>{guard.changed();setPriceQuantity(value);}} editable={!action.busy}/>}
      </>}
      <Field label={t("Minimum order")} value={minimumOrderSummary} onChangeText={value=>{guard.changed();setMinimumOrderSummary(value);}} editable={!action.busy} />
      <Field label={t("Usual preparation time")} value={leadTimeSummary} onChangeText={value=>{guard.changed();setLeadTimeSummary(value);}} editable={!action.busy} />
      <Field label={t("Supply capacity")} value={capacitySummary} onChangeText={value=>{guard.changed();setCapacitySummary(value);}} editable={!action.busy} />
      </View>
      <View style={{gap:16,display:panel==="media"?"flex":"none"}} accessibilityElementsHidden={panel!=="media"} importantForAccessibility={panel==="media"?"auto":"no-hide-descendants"}>
      <Copy>{t("Photos and videos")}</Copy>
      {media.map((m, i) => (
        <Card key={m.ref}>
          {m.kind === "image" ? (
            <Photo refPath={m.ref} privateImage height={130} />
          ) : (
            <Copy>{t("Video")}</Copy>
          )}
          <View style={s.row}>
            <Button
              secondary
              disabled={action.busy || i === 0}
              label={t("Move up")}
              onPress={() => {
                if(action.isBusy())return;guard.changed();
                setMedia((old) => {
                  const copy = [...old];
                  [copy[i - 1], copy[i]] = [copy[i], copy[i - 1]];
                  return copy;
                });
              }}
            />
            <Button
              secondary
              disabled={action.busy}
              label={t("Remove")}
              onPress={() => {if(!action.isBusy()){guard.changed();setMedia((old) => old.filter((_, j) => i !== j));}}}
            />
          </View>
        </Card>
      ))}
      {assets.map((a, i) => (
        <Card key={a.uri}>
          <Photo refPath={a.uri} height={130} />
          <Button
            secondary
            disabled={action.busy}
            label={t("Remove")}
            onPress={() => {if(!action.isBusy()){guard.changed();setAssets((old) => old.filter((_, j) => j !== i));}}}
          />
        </Card>
      ))}
      <Button
        secondary
        disabled={action.busy}
        label={t("Add photos")}
        onPress={() =>
          void action.run(async () => {
            const chosen = await pickImages(true);
            if (
              chosen.length +
                assets.length +
                media.filter((m) => m.kind === "image").length >
              8
            )
              throw Error("Use up to 8 photos.");
            if(chosen.length){guard.changed();setAssets((old) => [...old, ...chosen]);}
          }, "")
        }
      />
      <Card><Copy muted>{t("TikTok, YouTube, Facebook videos or Instagram Reels")}</Copy><Field label={t("Video link")} value={video} onChangeText={value=>{guard.changed();setVideo(value);}} editable={!action.busy} autoCapitalize="none"/><Button secondary disabled={action.busy||!video.trim()||media.filter(item=>item.kind==='video').length>=4} label={t('Add video')} onPress={()=>void action.run(async()=>{const result=await ownerRequest<{ref:string}>('owner/video-link',{url:video});guard.changed();setMedia(current=>[...current,{kind:'video',ref:result.ref}]);setVideo('');return false;})}/></Card>
      </View>
      <View style={{gap:16,display:panel==="publishing"?"flex":"none"}} accessibilityElementsHidden={panel!=="publishing"} importantForAccessibility={panel==="publishing"?"auto":"no-hide-descendants"}>
      <ChoiceField label={t('Availability')} value={availability} disabled={action.busy} options={[
        {value:'available',label:t('Available')},{value:'limited',label:t('Limited')},{value:'unavailable',label:t('Unavailable')},{value:'coming_soon',label:t('Coming soon')},{value:'not_listed',label:t('Do not show availability')},
      ]} onChange={value=>{if(!action.isBusy()){guard.changed();setAvailability(value);}}}/>
      <ProductSupply kind={kind} availability={availability}/>
      <Pressable accessibilityRole="checkbox" accessibilityLabel={t('Show on my page')} accessibilityState={{checked:published,disabled:action.busy}} aria-checked={published} disabled={action.busy} onPress={()=>{if(!action.isBusy()){guard.changed();setPublished(!published);}}} style={{minHeight:48,flexDirection:'row',alignItems:'center',gap:12,paddingVertical:10}}><View style={{height:24,width:24,borderWidth:1,borderRadius:4,borderColor:published?colors.brand:colors.line,backgroundColor:published?colors.brand:'white',alignItems:'center',justifyContent:'center'}}>{published&&<Icon name="check" color="white" size={18}/>}</View><Copy>{t('Show on my page')}</Copy></Pressable>
      </View>
      </ScrollView>
      <View testID="product-editor-actions" style={{paddingHorizontal:16,paddingVertical:12,borderTopWidth:1,borderColor:colors.line,backgroundColor:'white',gap:8}}>
        <ActionStatus state={action}/>
        <View style={{flexDirection:'row',alignItems:'stretch',gap:10,flexWrap:'wrap'}}>
          <View style={{flex:1,minWidth:120}}><Button disabled={action.busy||!name.trim()} label={t('Save changes')} wrapLabel onPress={save}/></View>
          <View style={{flex:1,minWidth:120}}><Button secondary wrapLabel disabled={action.busy} label={t('Cancel')} onPress={()=>guard.requestLeave(onCancel)}/></View>
        </View>
      </View>
      <OwnerEditConfirmation guard={guard}/>
    </View>
  );
}
