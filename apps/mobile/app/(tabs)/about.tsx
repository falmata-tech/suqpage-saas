import {usePublicScrollInset} from '../../src/public-scroll-inset';
import React, { useRef,useState,type KeyboardEvent } from "react";
import { View, Text, Pressable,ScrollView, StyleSheet,Platform } from "react-native";
import { router } from "expo-router";
import { ABOUT_INTRO, ABOUT_STOREFRONT_SECTIONS } from "../../../../lib/storefront-copy";
import { Screen, Button, Icon, colors } from "../../src/ui";
import { useApp } from "../../src/runtime";
import { createMarketNavigationIntent } from "../../src/incoming-link";
import {SvgXml} from "react-native-svg";
import {SHOWROOM_ART} from "../../../../lib/showroom-art";
import PublicSiteFooter from '../../src/PublicSiteFooter';

export default function About() {
  const { t } = useApp();
  const bottomInset=usePublicScrollInset();
  const scroll = useRef<ScrollView>(null);
  const tabs=useRef<Array<View|null>>([]),[audience,setAudience]=useState<typeof ABOUT_STOREFRONT_SECTIONS[number]['id']>(ABOUT_STOREFRONT_SECTIONS[0].id);
  const section=ABOUT_STOREFRONT_SECTIONS.find(item=>item.id===audience)!;
  function select(index:number,focus=false){setAudience(ABOUT_STOREFRONT_SECTIONS[index].id);scroll.current?.scrollTo({y:0,animated:false});if(focus)tabs.current[index]?.focus();}
  function navigate(event:KeyboardEvent<HTMLElement>,index:number){const next=event.key==='Home'?0:event.key==='End'?ABOUT_STOREFRONT_SECTIONS.length-1:event.key==='ArrowRight'?(index+1)%ABOUT_STOREFRONT_SECTIONS.length:event.key==='ArrowLeft'?(index+ABOUT_STOREFRONT_SECTIONS.length-1)%ABOUT_STOREFRONT_SECTIONS.length:null;if(next!==null){event.preventDefault();select(next,true);}}
  return <Screen scroll={false}><ScrollView ref={scroll} contentContainerStyle={[s.page,{paddingBottom:Math.max(30,bottomInset)}]}>
    <View style={s.headerRow}><Text accessibilityRole="header" style={s.heading}>{t("About AfricMade")}</Text><View testID="about-showroom-art" pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.graphic}><SvgXml xml={SHOWROOM_ART} width="100%" height="100%"/></View></View>
    <Text style={s.intro}>{t(ABOUT_INTRO)}</Text>
    <View style={s.tabs} accessibilityRole="tablist" accessibilityLabel={t('About AfricMade')}>{ABOUT_STOREFRONT_SECTIONS.map((item,index)=><Pressable key={item.id} ref={node=>{tabs.current[index]=node;}} nativeID={`about-tab-${item.id}`} accessibilityRole="tab" accessibilityState={{selected:audience===item.id}} aria-selected={audience===item.id} {...(Platform.OS==='web'?{tabIndex:audience===item.id?0:-1,'aria-controls':`about-panel-${item.id}`,onKeyDown:(event:KeyboardEvent<HTMLElement>)=>navigate(event,index)}:{})} onPress={()=>select(index)} style={[s.tab,audience===item.id&&s.selectedTab]}><Text style={s.tabText}>{t(item.label)}</Text></Pressable>)}</View>
    <View key={section.id} nativeID={`about-panel-${section.id}`} testID={`about-${section.id}`} role="tabpanel" aria-labelledby={`about-tab-${section.id}`} style={[s.section, section.id === "businesses" && s.business]}>
      <Text accessibilityRole="header" style={s.title}>{t(section.title)}</Text>
      <Text style={s.intro}>{t(section.description)}</Text>
      <Button label={t(section.action)} icon={section.id === "customers" ? "map" : "arrow"} onPress={() => router.navigate(section.id === "customers" ? `/?view=map&_intent=${createMarketNavigationIntent()}` : "/account")} />
      <View style={s.benefits}>{section.benefits.map(benefit => <View key={benefit.title} style={s.benefit}>
        <View style={s.icon}><Icon name={benefit.icon} size={21} color={colors.brand}/></View>
        <View style={{flex:1,gap:6}}><Text accessibilityRole="header" style={s.benefitTitle}>{t(benefit.title)}</Text><Text style={s.body}>{t(benefit.description)}</Text></View>
      </View>)}</View>
    </View>
    <PublicSiteFooter/>
  </ScrollView></Screen>;
}
const s = StyleSheet.create({
  page:{padding:16,paddingBottom:30,gap:18,maxWidth:780,width:"100%",alignSelf:"center"},
  heading:{flex:1,minWidth:0,fontSize:22,lineHeight:28,fontWeight:"700",color:colors.ink},
  headerRow:{flexDirection:"row",alignItems:"center",gap:12},graphic:{width:128,height:68,flexShrink:0},
  tabs:{flexDirection:'row',gap:8},
  tab:{flex:1,minWidth:48,minHeight:48,justifyContent:'center',alignItems:'center',padding:10,borderWidth:1,borderColor:colors.line,borderRadius:8,backgroundColor:'white'},
  selectedTab:{borderColor:colors.brand,backgroundColor:colors.soft},
  tabText:{fontSize:14,fontWeight:'700',textAlign:'center',color:colors.ink,flexShrink:1,width:'100%',minWidth:0},
  section:{padding:22,gap:16,borderRadius:16,borderWidth:1,borderColor:colors.line,backgroundColor:"white"},
  business:{backgroundColor:colors.soft,borderColor:"#f1ded0"},
  title:{fontSize:24,lineHeight:30,fontWeight:"700",color:colors.ink},
  intro:{fontSize:16,lineHeight:25,color:colors.muted},
  benefits:{gap:24,marginTop:10},
  benefit:{flexDirection:"row",gap:12},
  icon:{width:38,height:38,borderRadius:10,backgroundColor:"#fff4eb",borderWidth:1,borderColor:"#eeddd0",alignItems:"center",justifyContent:"center"},
  benefitTitle:{fontSize:16,lineHeight:22,fontWeight:"700",color:colors.ink},
  body:{fontSize:14,lineHeight:22,color:colors.muted},
});
