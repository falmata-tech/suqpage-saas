import * as Clipboard from "expo-clipboard";
import {openCopiedBrowserLink} from "../../../lib/browser-clipboard";
import {buildSocialInquiryMessage,inquiryHandoffs,MAX_INQUIRY_SELECTIONS,selectionKey} from "../../../lib/product-inquiry";
import { storefrontAccent } from "../../../lib/storefront-accent";
import { formatEtbOfferPrice, formatSupplyQuantity } from "../../../lib/offering-presentation";
import { showroomBusinessFacts, showroomVerificationRows } from "../../../lib/showroom-facts-presentation";
import React, { useEffect, useState } from "react";
import {
  View,
  Platform,
  Pressable,
  Text,
  TextInput,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { router } from "expo-router";
import type { Shop, Offering } from "@africmade/contracts";
import { useApp, API } from "./runtime";
import {
  Photo,
  LinkedText,
  Button,
  Chip,
  Status,
  useOpenLink,
  colors,
  Icon,
} from "./ui";
import YouTubeVideo from "./YouTubeVideo";
import { publicContactLinks, type PublicContactLink } from "../../../lib/business-profile-contacts";
import Gallery from "./Gallery";
import {Sheet} from './chrome';
import ProductSupply from './ProductSupply';
import {inquiryCatalogProduct,visibleCatalogProduct} from './catalog-products';
import {useBusinessInquiry} from './use-business-inquiry';
import {canOpenPublicContact} from '../../../lib/demo-inquiry-policy';
import {emptyShowroomBrowseState,showroomReturnMemory} from './showroom-return-state';
import {CATALOG_CARD_GAP,catalogCardStyle} from './catalog-card-layout';

const showroomSections = ['Products', 'Story', 'Verification', 'Contact'] as const;

export function ShowroomContent({ shop, preview = false, catalogReady = true }: { shop: Shop; preview?: boolean; catalogReady?:boolean }) {
  const { t } = useApp(), { fontScale, width } = useWindowDimensions();
  const inquiry=useBusinessInquiry(preview?null:shop);
  const accent = storefrontAccent(shop.accentColor);
  const accentBorder = accent ? {borderColor: accent.trim} : undefined;
  const openLink = useOpenLink();
  const [browse,setBrowse]=useState(()=>({...(preview?emptyShowroomBrowseState(shop.id):showroomReturnMemory.read(API,shop.id)),preview}));
  const [gridWidth,setGridWidth]=useState(0);
  const currentBrowse=browse.businessId===shop.id&&browse.preview===preview?browse:{...(preview?emptyShowroomBrowseState(shop.id):showroomReturnMemory.read(API,shop.id)),preview};
  const {query,categoryId}=currentBrowse;
  const setQuery=(value:string)=>setBrowse({...currentBrowse,query:value.slice(0,80)});
  const setCategoryId=(value:number|null)=>setBrowse({...currentBrowse,categoryId:value});
  const visibleProducts=shop.products.filter(visibleCatalogProduct);
  const categories=(shop.categories||[]).filter((category,index,all)=>Number.isSafeInteger(category.id)&&category.id>0&&category.name.trim()!==''&&all.findIndex(value=>value.id===category.id)===index).map(category=>({...category,count:visibleProducts.filter(product=>product.categoryId===category.id).length})).filter(category=>category.count>0);
  const activeCategory=categories.some(category=>category.id===categoryId)?categoryId:null;
  useEffect(()=>{
    const next={businessId:shop.id,query,categoryId:activeCategory,preview};
    if(browse.businessId!==shop.id||browse.preview!==preview||browse.categoryId!==activeCategory)setBrowse(next);
    if(!preview)showroomReturnMemory.remember(API,next);
  },[shop.id,query,activeCategory,preview]);
  const [selected, setSelected] = useState<Offering | null>(null);
  const [section, setSection] = useState<(typeof showroomSections)[number]>('Products');
  const [contactStatus,setContactStatus]=useState("");
  const [fallbackMessage,setFallbackMessage]=useState("");
  const [addingId,setAddingId]=useState<number|null>(null),[options,setOptions]=useState<Record<string,string>>({}),[notice,setNotice]=useState('');
  const choiceProduct=shop.products.find(product=>product.id===addingId&&visibleCatalogProduct(product));
  const validGroups=(product:Offering)=>product.options.every(group=>group.name.trim()!==''&&group.values.length>0&&group.values.every(value=>value.trim()!==''))&&new Set(product.options.map(group=>group.name)).size===product.options.length;
  const validOptions=(product:Offering,choices:Record<string,string>)=>validGroups(product)&&Object.keys(choices).length===product.options.length&&product.options.every(group=>Object.hasOwn(choices,group.name)&&group.values.includes(choices[group.name]));
  function closeChoices(){setAddingId(null);setOptions({});}
  function addProduct(id:number,choices:Record<string,string>){
    const product=shop.products.find(value=>value.id===id&&inquiryCatalogProduct(value));
    if(preview||!catalogReady||!inquiry.ready||!product||!validOptions(product,choices))return;
    let full=false;
    inquiry.setItems(current=>{
      if(current.some(item=>selectionKey(item.product.id,item.options)===selectionKey(id,choices)))return current;
      if(current.length>=MAX_INQUIRY_SELECTIONS){full=true;return current;}
      return [...current,{product,quantity:'',options:{...choices}}];
    });
    setNotice(full?t('Use up to 20 items per inquiry.'):'');
    if(!full)closeChoices();
  }
  function beginAdd(id:number){
    const product=shop.products.find(value=>value.id===id&&inquiryCatalogProduct(value));
    if(preview||!catalogReady||!inquiry.ready||!product||!validGroups(product))return;
    const defaults=Object.fromEntries(product.options.filter(group=>group.values.length===1).map(group=>[group.name,group.values[0]]));
    setNotice('');
    if(validOptions(product,defaults))addProduct(id,defaults);
    else{setOptions(defaults);setAddingId(id);}
  }
  async function contactWithSelections(contact: PublicContactLink) {
    if (preview || !catalogReady || !canOpenPublicContact(shop.isDemo, shop.approvedDemoContactMethods, contact.kind)) return;
    const items=inquiry.items;
    const message=buildSocialInquiryMessage(shop,items.map(item=>({id:item.product.id,name:item.product.name,quantity:item.quantity,options:item.options,service:item.product.kind==='service'})),API,t);
    const link=inquiryHandoffs(shop.contacts,message).find(item=>item.kind===contact.kind && item.external);
    if(!items.length||!link){await openLink(contact.href);return;}
    let copied=false,opened=false;setFallbackMessage("");
    if(Platform.OS==='web')({copied,opened}=await openCopiedBrowserLink(message,link.href,link.external));
    else{try{copied=await Clipboard.setStringAsync(message);}catch{}opened=await openLink(link.href);}
    setContactStatus(t(copied?'Message copied. Paste it in the conversation if needed.':'Select and copy your message'));
    if(!copied||!opened)setFallbackMessage(message);
  }

  const previewProduct=shop.products.find(product=>product.id===selected?.id&&visibleCatalogProduct(product));
  if (preview && previewProduct) return <View style={{ gap: 14 }}>
    <Button secondary label={t("Back")} onPress={() => setSelected(null)} />
    <Gallery media={previewProduct.media} privateImage />
    <Text style={v.title}>{previewProduct.name}</Text>
    <ProductSupply kind={previewProduct.kind} availability={previewProduct.availability}/>
    {previewProduct.priceMinor !== null && <Text style={v.price}>{formatEtbOfferPrice(previewProduct.priceMinor, previewProduct.priceQuantity, previewProduct.supplyUnit, t)}</Text>}
    <LinkedText style={v.body}>{previewProduct.description}</LinkedText>
  </View>;
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const products =
    shop?.products.filter((p) =>
      visibleCatalogProduct(p)&&(activeCategory===null||p.categoryId===activeCategory)&&words.every((w) =>
        (p.name + " " + p.description).toLocaleLowerCase().includes(w),
      ),
    ) || [];
  const { location, visits } = showroomBusinessFacts(shop.showroomFacts);
  const verification = showroomVerificationRows(shop.showroomFacts, shop.isDemo);
  const productionCapacity = shop.showroomFacts?.productionCapacity?.trim();
  const coverHeight = Math.min(265, Math.max(175, Math.round(width * .5)));
  const about = shop.about.trim();
  return (
    <View style={v.showroom}>
      <View style={[v.intro, accentBorder]}>
        {Boolean(shop.videoUrl || shop.cover) && <View style={accent ? { borderBottomWidth: 4, borderColor: accent.accent } : undefined}>
          {shop.videoUrl ? (
              <YouTubeVideo
                video={shop.videoUrl}
                allowSocial
                height={Math.max(200, coverHeight)}
                poster={shop.cover}
                posterTint={accent?.accent}
                privateImage={preview}
              />
            ) : (
              <View><Photo refPath={shop.cover} height={coverHeight} privateImage={preview} />{accent && <View style={[StyleSheet.absoluteFill, { pointerEvents:'none',backgroundColor: accent.accent, opacity: .08 }]} />}</View>
            )}
        </View>}
        <View style={v.identity}>
          <View style={v.identityHeading}>
            {shop.logo ? <View style={[v.logo, accent && {borderColor: accent.edge, backgroundColor: accent.soft}]}><Photo refPath={shop.logo} height={42} privateImage={preview} /></View> : null}
            <View style={v.identityCopy}>
              <Text accessibilityRole="header" style={v.title}>{shop.name}</Text>
              {location ? <View style={v.byline}><Icon name="pin" size={15} color={colors.muted}/><Text style={[v.handle, v.flexText]}>{location}</Text></View> : null}
              {!shop.isDemo && <Text style={[v.handle, accent && {color: accent.ink}]}>@{shop.handle}</Text>}
            </View>
          </View>
          {shop.isDemo && <View style={v.badges}><Text style={[v.badgeText, v.demo]}>{t('Example business')}</Text></View>}
        </View>
      </View>
      <View accessibilityRole="tablist" accessibilityLabel={t('Showroom sections')} style={v.sections}>
        {showroomSections.map(item => <Pressable key={item} testID={`showroom-section-${item.toLowerCase()}`}
          accessibilityRole="tab" accessibilityState={{selected: section === item}} aria-selected={section === item} onPress={() => setSection(item)}
          style={[v.sectionControl, section === item && {backgroundColor:accent?.soft || colors.soft, borderColor:accent?.edge || colors.brand}]}>
          <Text style={[v.sectionLabel, section === item && {color:accent?.ink || colors.brand}]}>{t(item)}</Text>
        </Pressable>)}
      </View>
      {section === 'Story' && <View style={[v.context, accentBorder]} role="tabpanel">
        <Text accessibilityRole="header" style={v.heading}>{t('About the producer')}</Text>
        {about ? <LinkedText style={v.body}>{about}</LinkedText> : <Text style={v.body}>{t('No story has been shared yet.')}</Text>}
        {productionCapacity ? <View style={v.production}>
          <Text accessibilityRole="header" style={v.productName}>{t('Production capacity')}</Text>
          <Text style={v.body}>{productionCapacity}</Text>
        </View> : null}
        {visits !== null && <Text style={v.body}>{t('Estimated visits')} · {visits} · {t('Last 30 days')}</Text>}
      </View>}
      {section === 'Verification' && <View style={[v.context, accentBorder]} role="tabpanel">
        <Text accessibilityRole="header" style={v.heading}>{t('Verification')}</Text>
        {verification.map(row => <View key={row.key} style={v.verificationRow}>
          <Text style={v.productName}>{t(row.label)}</Text>
          <View style={[v.verificationStatus, row.confirmed && v.verified, row.sample && v.demo]}>
            {(row.confirmed || row.sample) && <Icon name="check" size={14} color={row.confirmed ? '#1f6046' : '#51433d'}/>}
            <Text style={[v.badgeText, {color:row.confirmed ? '#1f6046' : row.sample ? '#51433d' : '#684a10'}]}>{t(row.statusLabel)}</Text>
          </View>
        </View>)}
      </View>}
      {section === 'Products' && <View style={[v.section, accentBorder]} role="tabpanel">
        <Text accessibilityRole="header" style={v.heading}>
          {t("Products")}{" "}
          <Text style={v.handle}>({visibleProducts.length})</Text>
        </Text>
        <View style={v.search}>
          <Icon name="search" size={19} />
          <TextInput
            accessibilityLabel={t("Search this business")}
            placeholder={t("Search this business")}
            value={query}
            maxLength={80}
            onChangeText={setQuery}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 48,
              color: colors.ink,
              fontSize: 14,
            }}
          />
          {query !== "" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Clear")}
              onPress={() => setQuery("")}
              style={v.searchClear}
            >
              <Icon name="close" size={18} />
            </Pressable>
          )}
        </View>
        {categories.length>0&&<View testID="showroom-categories" accessibilityLabel={t('Product category')} style={v.categories}>{[{id:null,name:t('All'),count:visibleProducts.length},...categories].map(category=><Pressable key={category.id??'all'} testID={`showroom-category-${category.id??'all'}`} accessibilityRole="button" accessibilityState={{selected:activeCategory===category.id}} aria-pressed={activeCategory===category.id} onPress={()=>setCategoryId(category.id)} style={[v.category,{borderColor:accent?.edge||colors.line,backgroundColor:activeCategory===category.id?(accent?.soft||colors.soft):'white'},activeCategory===category.id&&{borderWidth:2}]}><Text style={[v.categoryText,{color:activeCategory===category.id?(accent?.ink||colors.brand):colors.ink}]}>{category.name} ({category.count})</Text></Pressable>)}</View>}
        <Status error={inquiry.error} retry={inquiry.retry}/>
        {addingId===null&&Boolean(notice)&&<Text testID="showroom-inquiry-notice" accessibilityLiveRegion="polite" style={v.body}>{notice}</Text>}
        <View testID="showroom-product-grid" style={v.grid} onLayout={event=>{const width=event.nativeEvent.layout.width;if(Number.isFinite(width)&&width>0)setGridWidth(current=>current===width?current:width);}}>
          {products.map((p) => {
            const category = categories.find(value => value.id === p.categoryId);
            const added = inquiry.items.some(item => item.product.id === p.id);
            const canAdd = !preview && catalogReady && inquiry.ready && inquiryCatalogProduct(p) && validGroups(p);
            const action = added ? "Added to inquiry list" : "Add to inquiry list";
            const minimum = p.minimumOrderQuantity && p.supplyUnit
              ? formatSupplyQuantity(p.minimumOrderQuantity, p.supplyUnit, t)
              : p.minimumOrderSummary;
            const maximum = p.maximumOrderQuantity && p.supplyUnit
              ? formatSupplyQuantity(p.maximumOrderQuantity, p.supplyUnit, t)
              : null;
            const capacity = p.capacitySummary;
            return <View key={p.id} testID={`showroom-product-${p.id}`} style={[v.product,catalogCardStyle(gridWidth,fontScale),accentBorder]}>
              <Photo
                refPath={p.media.find(m => m.kind === "image")?.ref || ""}
                privateImage={preview}
                height={width < 600 ? 126 : 172}
              />
              <View style={v.productCopy}>
                {category && <Text testID={`showroom-product-category-${p.id}`} style={[v.productCategory, accent && {backgroundColor: accent.soft, color: accent.ink}]}>{category.name}</Text>}
                <Text accessibilityRole="header" style={v.productName}>{p.name}</Text>
                {Boolean(p.description)&&<Text testID={`showroom-product-description-${p.id}`} numberOfLines={2} style={v.description}>{p.description}</Text>}
                <ProductSupply kind={p.kind} availability={p.availability}/>
                <Text style={v.price}>{p.priceMinor !== null ? formatEtbOfferPrice(p.priceMinor, p.priceQuantity, p.supplyUnit, t) : t("Ask for price")}</Text>
                {minimum ? <View><Text style={v.handle}>{t("Minimum order")}</Text><Text style={v.description}>{minimum}</Text></View> : null}
                {maximum ? <View><Text style={v.handle}>{t("Maximum order")}</Text><Text style={v.description}>{maximum}</Text></View> : null}
                {capacity ? <View><Text style={v.handle}>{t("Supply capacity")}</Text><Text style={v.description}>{capacity}</Text></View> : null}
              </View>
              <View style={v.actions}>
                <Pressable
                  testID={`showroom-product-details-${p.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("{value1}: {value2}", {value1: t("View details"), value2: p.name})}
                  onPress={() => preview ? setSelected(p) : router.push({pathname: "/product", params: {handle: shop.handle, id: p.id}})}
                  style={[v.details, accent && {backgroundColor: accent.accent, borderColor: accent.edge, borderWidth: 1}]}
                >
                  <Text style={[v.detailsLabel, accent && {color: accent.on}]}>{t("View details")}</Text><Icon name="arrow" size={13} color={accent?.on || '#fff'} />
                </Pressable>
                <Pressable
                  testID={`showroom-product-add-${p.id}`}
                  accessibilityRole="button"
                  accessibilityLabel={t("{value1}: {value2}", {value1: t(action), value2: p.name})}
                  disabled={!canAdd || added}
                  accessibilityState={{disabled: !canAdd || added}}
                  onPress={() => beginAdd(p.id)}
                  style={[v.add, {backgroundColor: accent?.soft || colors.soft, borderColor: accent?.edge || colors.line}, !canAdd && {opacity: .52}]}
                >
                  <Icon name={added ? "check" : "plus"} size={15} color={accent?.ink || colors.brand} /><Text style={[v.addText, {color: accent?.ink || colors.brand}]}>{t(action)}</Text>
                </Pressable>
              </View>
            </View>;
          })}
        </View>
        {products.length === 0 && (
          <Text style={v.body}>{t("No matches found")}</Text>
        )}
      </View>}
      <Sheet visible={addingId!==null} title={choiceProduct?.name||t('Products')} onClose={closeChoices}><View testID="showroom-product-options" style={{gap:14}}>
        {Boolean(notice)&&<Text accessibilityLiveRegion="polite" style={v.body}>{notice}</Text>}
        {choiceProduct&&<>{choiceProduct.options.map(group=><View key={group.name} style={{gap:8}}><Text style={v.productName}>{group.name}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>{group.values.map(value=><Chip key={value} minHeight={48} label={value} selected={options[group.name]===value} onPress={()=>setOptions(current=>({...current,[group.name]:value}))}/>)}</View></View>)}
        <Button secondary label={t('Cancel')} onPress={closeChoices}/><View testID="showroom-product-options-add"><Button accentColor={shop.accentColor} wrapLabel label={t('Add to inquiry list')} disabled={preview||!catalogReady||!inquiry.ready||!inquiryCatalogProduct(choiceProduct)||!validOptions(choiceProduct,options)} onPress={()=>addProduct(choiceProduct.id,options)}/></View></>}
      </View></Sheet>
      {section === 'Contact' && <View role="tabpanel" style={[v.contact, accent && { backgroundColor: accent.soft, borderTopWidth: 2, borderColor: accent.edge }]}>
        <Text style={[v.title, { color: accent ? colors.ink : "white" }]}>
          {t("Stay in touch")}
        </Text>
        {!preview&&<Button accentColor={shop.accentColor} wrapLabel disabled={!catalogReady||!inquiry.ready} label={t("Contact this business")} onPress={()=>router.push({pathname:"/inquiry",params:{handle:shop.handle,mode:"contact"}})}/>}
        {publicContactLinks(shop.contacts).filter(c=>["website","tiktok","instagram","facebook"].includes(c.kind)).map((c) => (
          <Pressable
            key={c.kind}
            accessibilityRole="link"
            disabled={preview || !catalogReady || !canOpenPublicContact(shop.isDemo, shop.approvedDemoContactMethods, c.kind)}
            accessibilityState={{disabled:preview || !catalogReady || !canOpenPublicContact(shop.isDemo, shop.approvedDemoContactMethods, c.kind)}}
            accessibilityLabel={t(c.label)}
            onPress={() => void contactWithSelections(c)}
            style={[v.contactLink, accent && { borderColor: accent.edge }]}
          >
            <Text
              style={{ color: accent?.ink || "white", fontSize: 15, fontWeight: "600" }}
            >
              {t(c.label)}
            </Text>
            <Icon name="arrow" color={accent?.ink || "white"} size={18} />
          </Pressable>
        ))}
        {Boolean(contactStatus)&&<Text style={[v.body,{color:accent?.ink || "white"}]} accessibilityLiveRegion="polite">{contactStatus}</Text>}
        {Boolean(fallbackMessage)&&<Text selectable style={[v.body,{color:accent?.ink || "white"}]}>{fallbackMessage}</Text>}
        {!preview && <Button secondary label={t("Open website")} onPress={()=>void openLink(`${API}/@${shop.handle}`)}/> }
      </View>}
    </View>
  );
}
const v = StyleSheet.create({
  showroom: {
    alignSelf: "center",
    width: "100%",
    maxWidth: 800,
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
    backgroundColor: "#f5f6f3",
  },
  intro: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 15,
    backgroundColor: colors.white,
  },
  identity: { padding: 14, gap: 10 },
  identityHeading: { flexDirection: "row", alignItems: "center", gap: 10 },
  identityCopy: { flex: 1, minWidth: 0, gap: 3 },
  byline: { flexDirection: "row", alignItems: "center", gap: 4 },
  flexText: { flexShrink: 1 },
  logo: { width: 52, padding: 4, borderRadius: 9, borderWidth: 1, borderColor: colors.line },
  title: { fontSize: 25, lineHeight: 31, fontWeight: "800", color: colors.ink },
  handle: { fontSize: 12, color: colors.muted },
  badges: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6 },
  badgeText: { flexShrink: 1, fontSize: 12, lineHeight: 17, fontWeight: "700" },
  demo: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7, backgroundColor: '#f0eeeb', color:'#51433d' },
  sections: {flexDirection:'row', flexWrap:'wrap', gap:4, padding:4, backgroundColor:colors.white, borderRadius:14, borderWidth:1, borderColor:colors.line},
  sectionControl: {minHeight:48, flexGrow:1, maxWidth:'100%', justifyContent:'center', paddingHorizontal:9, paddingVertical:6, borderWidth:1, borderColor:'transparent', borderRadius:10},
  sectionLabel: {textAlign:'center', fontSize:13, lineHeight:18, color:colors.ink, fontWeight:'700'},
  context: {padding:16, gap:14, borderWidth:1, borderColor:colors.line, borderRadius:15, backgroundColor:colors.white},
  verificationRow: {gap:6, paddingTop:10, borderTopWidth:1, borderColor:colors.line},
  verificationStatus: {alignSelf:'flex-start', maxWidth:'100%', flexDirection:'row', alignItems:'center', gap:5, paddingHorizontal:8, paddingVertical:5, borderRadius:7, backgroundColor:'#f5efdd'},
  verified: {backgroundColor:'#e7f3ed'},
  section: { padding: 10, gap: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 15, backgroundColor: colors.white },
  body: { fontSize: 14, lineHeight: 22, color: colors.muted },
  heading: { fontSize: 19, fontWeight: "700", color: colors.ink },
  production: { gap: 4, padding: 10, backgroundColor: "#f3f6f2", borderRadius: 9 },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 9,
    backgroundColor: "#f5f6f4",
  },
  searchClear: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  categories:{flexDirection:'row',flexWrap:'wrap',gap:8},
  category:{minHeight:48,minWidth:48,maxWidth:'100%',justifyContent:'center',paddingVertical:9,paddingHorizontal:11,borderWidth:1,borderRadius:12},
  categoryText:{fontSize:13,lineHeight:18,fontWeight:'600',flexShrink:1},
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: CATALOG_CARD_GAP,
  },
  product: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 11,
    overflow: "hidden",
  },
  productCopy: { flexGrow: 1, gap: 5, padding: 9 },
  productCategory: { alignSelf: "flex-start", paddingHorizontal: 5, paddingVertical: 3, borderRadius: 5, backgroundColor: "#edf1ed", color: colors.muted, fontSize: 11 },
  productName: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    color: colors.ink,
  },
  description:{fontSize:12,lineHeight:18,color:colors.muted},
  actions: { gap: 6, padding: 8, paddingTop: 0 },
  details: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 6, paddingVertical: 8, backgroundColor: colors.ink, borderRadius: 7 },
  detailsLabel: { minWidth: 0, flexShrink: 1, color: "#fff", fontSize: 12, lineHeight: 16, fontWeight: "700", textAlign: "center" },
  add: { minWidth: 48, minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingHorizontal: 6, paddingVertical: 8, borderWidth: 1, borderRadius: 7 },
  addText: { minWidth: 0, flexShrink: 1, fontSize: 12, lineHeight: 16, fontWeight: "700", textAlign: "center" },
  price: { fontSize: 13, fontWeight: "700", color: colors.ink },
  contact: { backgroundColor: "#263a38", padding: 16, gap: 12, borderRadius: 15 },
  contactLink: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    minHeight: 48,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ffffff44",
    borderRadius: 6,
  },
});
