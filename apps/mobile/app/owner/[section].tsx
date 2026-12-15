import {ExampleBadge} from '../../src/ExampleVisibility';
import {Redirect} from 'expo-router';
import {CoverEditor,ShowroomMenu} from "../../src/owner-profile";
import ProductSupply from '../../src/ProductSupply';
import {HandleEditor} from "../../src/owner-handle";
import React from "react";
import { View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { OwnerHome } from "@africmade/contracts";
import { useApp, useLoad } from "../../src/runtime";
import { Screen, Copy, Button, Card, Photo, Status } from "../../src/ui";
import { Setup, PageEditor, ProductEditor } from "../../src/owner-forms";
import { BusinessForm, BusinessSummary, Settings } from "../../src/owner-business";
import { Inquiries, SupportList, OwnerChat } from "../../src/owner-inbox";
import {ownerPageTask} from '../../../../lib/owner-page-tasks';
import {useOwnerNavigation} from '../../src/owner-edit-navigation';
import ResourceLoading from '../../src/ResourceLoading';
import OwnerProducerVerification from '../../src/OwnerProducerVerification';
export default function OwnerScreen() {
  const { section: screen, id, view, returnTo } = useLocalSearchParams<{
      section: string;
      id?: string;
      view?: string;
      returnTo?: string;
    }>(),
    { session, t } = useApp();
  if (!session)
    return (
      <Screen>
        <Copy>{t("Sign in to AfricMade.")}</Copy>
        <Button label={t("Sign in")} onPress={() => router.replace("/account")} />
      </Screen>
    );
  if (screen === "transport" || screen === "transport-history") return <Redirect href="/account"/>;
  if (!["setup", "producer-verification", "support", "inquiries", "chat", "showroom", "cover", "handle", "page", "business", "settings", "product", "products"].includes(screen))
    return <Screen>
      <Copy big heading>{t("Page not found.")}</Copy>
      <Button secondary label={t("Back to account")} onPress={() => router.replace("/account")} />
    </Screen>;
  if (screen === "setup") return <Screen><Setup /></Screen>;
  if (screen === 'producer-verification') return <Screen>
    <Button secondary label={t('Back to account')} onPress={()=>router.replace('/account')}/>
    <OwnerProducerVerification/>
  </Screen>;
  if (screen === "support" || screen === "inquiries" || screen === "chat") {
    const thread = screen === "chat";
    const back = () => {
      if (thread && returnTo === "support" && router.canGoBack()) router.back();
      else if (thread) router.replace("/owner/support");
      else router.replace("/account");
    };
    return (
      <Screen>
        <Button secondary wrapLabel label={t(thread ? "Back to support inbox" : "Back to account")} onPress={back} />
        {screen === "inquiries" ? <Inquiries focusId={id}/> : thread ? (id ? <OwnerChat key={id} id={id}/> : <Copy>{t("Page not found.")}</Copy>) : <SupportList/>}
      </Screen>
    );
  }
  return <OwnerWorkspace screen={screen} id={id} view={view} returnTo={returnTo} />;
}

function OwnerWorkspace({ screen, id, view, returnTo }: {screen: string; id?: string; view?: string; returnTo?: string}) {
  const { t, ownerRequest,exampleVisibility } = useApp();
  const navigate=useOwnerNavigation();
  const load = useLoad(
    () => ownerRequest<OwnerHome>("owner/home"),
    [screen, id],
    screen === "products",
  );
  const backToProfile=()=>router.replace("/account");
  const backToShowroom=()=>router.replace({pathname:'/owner/[section]',params:{section:'showroom',returnTo:'profile'}});
  const backToBusiness=()=>router.replace({pathname:'/owner/[section]',params:{section:'business',returnTo:'profile'}});
  const backToSettings=()=>router.replace({pathname:'/owner/[section]',params:{section:'settings',returnTo:'profile'}});
  const backToProducts=()=>router.replace({pathname:'/owner/[section]',params:{section:'products'}});
  const done=returnTo === "profile" ? backToProfile : backToShowroom;
  return (
    <View style={{ flex: 1 }}>
      <Screen key={`${screen}:${screen==='page'?'':view||''}:${id||''}`} scroll={screen!=='product'}>
        <ResourceLoading load={load} variant={screen==='products'?'list':screen==='settings'||screen==='showroom'?'profile':'editor'}/>
        {screen!=='page'&&screen!=='product'&&<View style={screen==='product'?{paddingHorizontal:16,paddingTop:12}:undefined}><Button secondary label={t(screen==='product'?'Products':returnTo==='showroom'?'Back to your showroom':returnTo==='settings'?'Account settings':returnTo==='business'?'Business details':'Back to account')} onPress={()=>navigate(screen==='product'?backToProducts:returnTo==='showroom'?backToShowroom:returnTo==='settings'?backToSettings:returnTo==='business'?backToBusiness:backToProfile)}/></View>}
        {load.data && (
          <>
            {screen === "showroom" ? <ShowroomMenu/> : screen === "cover" ? <CoverEditor home={load.data} onSaved={done} onCancel={done}/> : screen === "handle" ? <HandleEditor initialHandle={load.data.shop.handle} onSaved={done} onCancel={done}/> : screen === "page" ? (
              <PageEditor home={load.data} reload={load.reload} onSaved={done} onCancel={done} backLabel={returnTo==='profile'?'Back to account':'Back to your showroom'} initialTask={ownerPageTask(view)} initialPreview={view === "preview" || view==='color' || (!view && load.data.shop.status === "draft")} />
            ) : screen === "business" ? (
              view==='edit'?<BusinessForm onSaved={returnTo==='profile'?backToProfile:backToBusiness} onCancel={returnTo==='profile'?backToProfile:backToBusiness}/>:<BusinessSummary onEdit={()=>router.push({pathname:'/owner/[section]',params:{section:'business',view:'edit',returnTo:'business'}})}/>
            ) : screen === "settings" ? (
              <Settings key={view||'summary'} home={load.data} view={view} onSaved={returnTo==='profile'?backToProfile:backToSettings}/>
            ) : screen === "product" ? (
              <ProductEditor
                home={load.data}
                id={id}
                onCancel={backToProducts}
                onSaved={() =>
                  router.replace({
                    pathname: "/owner/[section]",
                    params: { section: "products" },
                  })
                }
              />
            ) : screen === "products" ? (
              <>
                <Copy big heading>{t("Products")}</Copy>
                <Button
                  label={t("Add product")}
                  icon="plus"
                  onPress={() =>
                    router.push({
                      pathname: "/owner/[section]",
                      params: { section: "product" },
                    })
                  }
                />
                {load.data.shop.products.filter(p=>!exampleVisibility?.hideExamples||!load.data?.exampleProductIds?.includes(p.id)).map((p) => (
                  <Card key={p.id}>
                    {load.data?.exampleProductIds?.includes(p.id)&&<ExampleBadge/>}
                    <View style={{flexDirection:'row',alignItems:'center',gap:12}}>
                    <View style={{width:72,flexShrink:0}}><Photo
                      refPath={
                        p.media.find((m) => m.kind === "image")?.ref || ""
                      }
                      privateImage
                      height={72}
                    /></View>
                    <View style={{flex:1,minWidth:0,gap:4}}><Copy>{p.name}</Copy>
                    <Copy muted>{t(p.kind==='service'?'Retired listing':p.published ? "Published" : "Draft")}</Copy>
                    <ProductSupply kind={p.kind} availability={p.availability}/>
                    </View>
                    <View style={{maxWidth:90,flexShrink:0}}><Button
                      secondary
                      wrapLabel
                      label={t("Edit")}
                      onPress={() =>
                        router.push({
                          pathname: "/owner/[section]",
                          params: { section: "product", id: p.id },
                        })
                      }
                    /></View></View>
                  </Card>
                ))}
              </>
            ) : (
              <Copy>{t("Page not found.")}</Copy>
            )}
          </>
        )}
      </Screen>

    </View>
  );
}
