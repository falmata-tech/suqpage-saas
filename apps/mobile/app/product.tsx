import {ExampleBadge} from '../src/ExampleVisibility';
import { formatEtbOfferPrice, formatSupplyQuantity } from "../../../lib/offering-presentation";
import { supplyUnitLabel } from "../../../lib/offering-terms";
import { canInquireForAvailability } from "../../../lib/offerings";
import {
  selectionKey,
  MAX_INQUIRY_SELECTIONS,
} from "../../../lib/product-inquiry";
import React, { useRef, useState } from "react";
import { View, Text } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { Shop } from "@africmade/contracts";
import { useApp, useLoad, request } from "../src/runtime";
import { Screen, Copy, LinkedText, Card, Button, Chip, Status, s } from "../src/ui";
import Gallery from "../src/Gallery";
import ProductSupply from '../src/ProductSupply';
import {orderScopeLabels} from '../../../lib/order-scope';
import {visibleCatalogProduct} from '../src/catalog-products';
import {CatalogSafety} from '../src/CatalogSafety';
import {useBusinessInquiry} from '../src/use-business-inquiry';
import ResourceLoading from '../src/ResourceLoading';
import {usePublicShop} from '../src/use-public-shop';
export default function Product() {
  const { handle, id } = useLocalSearchParams<{ handle: string; id: string }>(),
    { t } = useApp();
  const load = usePublicShop(handle);
  const identity=JSON.stringify([handle,id]);
  const emptySelection=()=>({identity,options:{} as Record<string,string>,notice:''});
  const [selection,setSelection]=useState(emptySelection);
  const currentSelection=selection.identity===identity?selection:emptySelection();
  if(selection.identity!==identity)setSelection(currentSelection);
  const{options,notice}=currentSelection;
  const setOptions=(change:React.SetStateAction<Record<string,string>>)=>setSelection(current=>current.identity===identity?{...current,options:typeof change==='function'?change(current.options):change}:current);
  const setNotice=(value:string)=>setSelection(current=>current.identity===identity?{...current,notice:value}:current);
  const shop = load.data,
    product = shop?.products.find((p) => p.id === Number(id)&&visibleCatalogProduct(p));
  const supplyUnit = product?.supplyUnit;
  const unit = product?.quantityUnit || (supplyUnit ? t(supplyUnitLabel(supplyUnit)) : "");
  const minimumOrder = supplyUnit && product?.minimumOrderQuantity ? formatSupplyQuantity(product.minimumOrderQuantity, supplyUnit, t) : product?.minimumOrderSummary;
  const maximumOrder = supplyUnit && product?.maximumOrderQuantity ? formatSupplyQuantity(product.maximumOrderQuantity, supplyUnit, t) : "";
  const ready =
    !load.loading&&!load.error&&product &&
    canInquireForAvailability(product.availability) &&
    product.options.every((o) => o.values.includes(options[o.name]));
  const authority=useRef({identity,shop,product,options,ready});
  authority.current={identity,shop,product,options,ready};
  const inquiry=useBusinessInquiry(shop);
  function inquire(single: boolean) {
    const current=authority.current;
    if(current.identity!==identity||!current.ready||!current.shop||!current.product)return;
    const{shop,product,options}=current;
    const item = { product, quantity: "", options };
    if (single) {
      router.push({
        pathname: "/inquiry",
        params: {
          handle,
          id: String(product.id),
          options: JSON.stringify(options),
        },
      });
      return;
    }
    if(!inquiry.ready)return;
    const remaining = inquiry.items.filter(
      (i) =>
        selectionKey(i.product.id, i.options) !==
        selectionKey(product.id, options),
    );
    if (remaining.length >= MAX_INQUIRY_SELECTIONS) {
      setNotice(t("Use up to 20 items per inquiry."));
      return;
    }
    inquiry.setItems(()=>[...remaining,item]);
    setNotice(t("Added to inquiry list"));
  }
  const inquiryActions = shop && product ? (
    <View style={{ gap: 8 }}>
      <Button
        accentColor={shop.accentColor}
        disabled={!ready}
        wrapLabel
        label={t("Inquire about this item only")}
        onPress={() => inquire(true)}
      />
      <Button
        accentColor={shop.accentColor}
        disabled={!ready||!inquiry.ready}
        wrapLabel
        secondary
        label={t("Add to inquiry list")}
        icon="plus"
        onPress={() => inquire(false)}
      />
      {Boolean(notice) && <Copy>{notice}</Copy>}
    </View>
  ) : null;
  return (
    <Screen>
      <ResourceLoading load={load} variant="product"/>
      <Status error={inquiry.error} retry={inquiry.retry}/>
      {shop && product ? (
        <CatalogSafety business={shop} productId={product.id}>
          <View style={{ gap: 6 }}>
            <Copy big heading>{product.name}</Copy>
            <Copy muted>{shop.name}</Copy>
            {shop.isDemo && <ExampleBadge/>}
            <ProductSupply kind={product.kind} availability={product.availability}/>
            {product.priceMinor !== null ? (
              <Copy big>{formatEtbOfferPrice(product.priceMinor, product.priceQuantity, supplyUnit, t)}</Copy>
            ) : <Copy>{t("Ask for price")}</Copy>}
          </View>
          <Button secondary wrapLabel label={t('View showroom')}
            onPress={() => router.navigate({pathname:'/shop/[handle]', params:{handle:shop.handle}})}/>
          {product.options.length === 0 && inquiryActions}
          <Gallery media={product.media} />
          {orderScopeLabels(product.orderScope).length ? <View style={s.wrap}>{orderScopeLabels(product.orderScope).map(label=><View key={label} style={{backgroundColor:'#fff1e9',borderColor:'#d7b4a3',borderWidth:1,borderRadius:20,paddingHorizontal:12,paddingVertical:8}}><Text style={{color:'#8f340f',fontWeight:'600'}}>{t(label)}</Text></View>)}</View> : null}
          {(unit || minimumOrder || maximumOrder || product.leadTimeSummary || product.capacitySummary) ? <Card>
            {unit ? <Copy>{t(product.quantityUnit ? "Price unit" : "Quantity unit")}: {unit}</Copy> : null}
            {minimumOrder ? <Copy>{t("Minimum order")}: {minimumOrder}</Copy> : null}
            {maximumOrder ? <Copy>{t("Maximum order")}: {maximumOrder}</Copy> : null}
            {product.leadTimeSummary ? <Copy>{t("Usual preparation time")}: {product.leadTimeSummary}</Copy> : null}
            {product.capacitySummary ? <Copy>{t("Supply capacity")}: {product.capacitySummary}</Copy> : null}
          </Card> : null}
          {product.highlights?.length ? <Card>{product.highlights.map((fact,index)=><Copy key={`${index}-${fact}`}>• {fact}</Copy>)}</Card> : null}
          <LinkedText>{product.description}</LinkedText>
          {product.options.map((o) => (
            <Card key={o.name}>
              <Copy>{o.name}</Copy>
              <View style={s.wrap}>
                {o.values.map((v) => (
                  <Chip
                    key={v}
                    label={v}
                    selected={options[o.name] === v}
                    onPress={() => setOptions((s) => ({ ...s, [o.name]: v }))}
                  />
                ))}
              </View>
            </Card>
          ))}
          {product.options.length > 0 && inquiryActions}
        </CatalogSafety>
      ) : (
        shop && <Copy>{t("Currently unavailable")}</Copy>
      )}
    </Screen>
  );
}
