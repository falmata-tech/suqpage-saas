import assert from 'node:assert/strict';import {test} from 'node:test';import vm from 'node:vm';import {build} from 'esbuild';
import {createRequire} from 'node:module';import path from 'node:path';
import {createUiText} from '../lib/i18n/core';import am from '../lib/i18n/messages/am.json';import om from '../lib/i18n/messages/om.json';import so from '../lib/i18n/messages/so.json';import ti from '../lib/i18n/messages/ti.json';
type Node={type:string|((props:Record<string,unknown>)=>unknown);props:Record<string,unknown>&{children?:unknown}};
const home={shop:{name:'Fixture Store',handle:'fixture-store',logo:'private/logo',status:'draft',products:[],contacts:{phone:'PUBLIC_PHONE'}},user:{name:'PRIVATE_NAME',email:'PRIVATE_EMAIL',phone:'PRIVATE_PHONE'},activity:{visitsTotal:137,visits30Days:19,products:7,newInquiries:999}};
const bundled=build({entryPoints:['apps/mobile/src/owner-profile.tsx','apps/mobile/src/owner-business.tsx','apps/mobile/src/main-navigation.tsx','apps/mobile/src/AttentionAlerts.tsx','apps/mobile/app/owner/[section].tsx'],bundle:true,write:false,outdir:'/tmp/suqpage-account-hub-test',platform:'node',format:'cjs',plugins:[{name:'account-hub-ports',setup(b){
 b.onResolve({filter:/^(?:react(?:\/jsx-runtime)?|react-native|expo-router|react-native-safe-area-context|expo-document-picker|expo-file-system|(?:\.\/|\.\.\/\.\.\/src\/)(?:runtime|ui|owner-forms|owner-inbox|owner-handle|CountrySelector|CitySelector|OwnerLocationPicker|LocationVisibilityChoices|AttentionAlerts|chrome|attention-platform|OwnerTransportHistory|OwnerEmailChange|owner-edit-navigation|OwnerEditConfirmation))$/},a=>({path:a.path.split('/').at(-1)!,namespace:'ports'}));
 b.onResolve({filter:/BusinessTransportWorkspace$/},()=>({path:'BuyingScreen',namespace:'ports'}));
 b.onLoad({filter:/.*/,namespace:'ports'},a=>({loader:'js',contents:
  a.path==='react'?`export const useState=initial=>{const i=fixture.cursor++;if(!(i in fixture.states))fixture.states[i]=typeof initial==='function'?initial():initial;return[fixture.states[i],v=>fixture.states[i]=typeof v==='function'?v(fixture.states[i]):v];};export const useEffect=effect=>fixture.effects.push(effect),useRef=initial=>({current:initial}),createContext=()=>({}),useContext=()=>fixture.attention;export default {};`
  :a.path==='jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx,Fragment='Fragment';`
  :a.path==='react-native'?`export const View='View',Text='Text',Pressable='Pressable',Platform={OS:'android'},AppState={currentState:'active'},StyleSheet={create:value=>value},useWindowDimensions=()=>({width:390,height:844,fontScale:1});`
  :a.path==='expo-router'?`export const Redirect='Redirect',useLocalSearchParams=()=>fixture.params,useGlobalSearchParams=()=>fixture.params,usePathname=()=>fixture.path,router={canGoBack:()=>fixture.canGoBack,back:()=>fixture.routes.push({kind:'back'}),push:route=>fixture.routes.push({kind:'push',route}),replace:route=>fixture.routes.push({kind:'replace',route}),navigate:route=>fixture.routes.push({kind:'navigate',route})};`
  :a.path==='react-native-safe-area-context'?`export const useSafeAreaInsets=()=>({bottom:0});`
  :a.path==='expo-document-picker'?`export const getDocumentAsync=async()=>{throw Error('Unexpected document picker access');};`
  :a.path==='expo-file-system'?`export class File{constructor(){throw Error('Unexpected verification file access');}}`
  :a.path==='runtime'?`export const useApp=()=>fixture.app,useLoad=fn=>{fixture.loads.push(fn);return{data:fixture.app.session?fixture.home:null,loading:false,error:'',reload(){}};},request=async()=>{throw Error('Unexpected public request');},API='https://suqpage.com';`
  :a.path==='ui'?`export const Copy='Copy',Button='Button',Card='Card',Photo='Photo',Field='Field',Chip='Chip',Status='Status',Icon='Icon',Screen='Screen',colors={},s={},useOpenLink=()=>()=>{};`
  :a.path==='owner-forms'?`export const Setup='Setup',PageEditor='PageEditor',ProductEditor='ProductEditor',useAction=()=>({busy:false,isBusy:()=>false,run:async fn=>fn()}),ActionStatus='ActionStatus',pickImages=async()=>[],addAsset=async()=>{};`
  :a.path==='owner-edit-navigation'?`export const useOwnerNavigation=()=>leave=>leave(),useOwnerEditGuard=state=>({confirming:false,changed(){},checkpoint:()=>0,requestLeave:leave=>{if(!state.busy&&!state.isBusy?.())leave();},keepEditing(){},discard(){},complete:leave=>leave?.()});`
  :a.path==='owner-inbox'?`export const Inquiries='Inquiries',SupportList='SupportList',OwnerChat='OwnerChat';`
  :a.path==='owner-handle'?`export const HandleEditor='HandleEditor';`
  :a.path==='OwnerEmailChange'?`export const nativeOwnerEmailChangeEnabled=false;export default 'OwnerEmailChange';`
  :a.path==='AttentionAlerts'?`export const OwnerAlerts='OwnerAlerts',useOwnerAlertCount=()=>0;`
  :a.path==='chrome'?`export const Sheet='Sheet';`
  :a.path==='attention-platform'?`export const attentionRoute=()=>{},listenToAttentionTap=()=>{},currentNotificationDevice=async()=>fixture.registered?{kind:'expo',token:'fixture-device'}:null,notificationDevice=async()=>{fixture.devices++;return{kind:'expo',token:'fixture-device'};};`
  :`export default '${a.path}';`
 }));
}}]});
async function component(entry:string){const fixture={states:[] as unknown[],effects:[] as Array<()=>void>,registered:false,cursor:0,routes:[] as Array<{kind:string;route:unknown}>,loads:[] as Array<()=>Promise<unknown>>,home,params:{section:'showroom',returnTo:'profile'} as Record<string,string>,path:'/account',canGoBack:true,devices:0,attention:null as unknown,app:{t:createUiText({}),locale:'en',session:{user:{id:'owner'}},ownerRequest:async()=>{throw Error('Unexpected write');},signOut:async()=>{},logoutPending:false}};
 const output=(await bundled).outputFiles.find(file=>file.path.endsWith('/'+entry+'.js'))!;assert.ok(output,entry);
 const module={exports:{} as Record<string,(props:Record<string,unknown>)=>Node>};vm.runInNewContext(output.text,{module,exports:module.exports,fixture});
 const render=(name:string,props:Record<string,unknown>={})=>{fixture.cursor=0;return nodes(module.exports[name](props));};return{fixture,render};}
function nodes(value:unknown):Node[]{if(!value||typeof value!=='object')return[];const node=value as Node;return[node,...[node.props.children].flat(Infinity).flatMap(nodes)];}
const name=(node:Node)=>typeof node.type==='function'?node.type.name:node.type;
function workspaceTree(render: Awaited<ReturnType<typeof component>>['render']) {
 const workspace=render('default')[0];
 assert.equal(name(workspace),'OwnerWorkspace');
 return nodes((workspace.type as (props:Record<string,unknown>)=>unknown)(workspace.props));
}
function text(value:unknown):string {if(Array.isArray(value))return value.map(text).join('');if(value&&typeof value==='object')return text((value as Node).props.children);return typeof value==='string'||typeof value==='number'?String(value):'';}
const button=(tree:Node[],label:string)=>tree.find(n=>(name(n)==='Button'&&n.props.label===label)||(name(n)==='Pressable'&&n.props.accessibilityLabel===label));
const press=(node:Node)=>{assert.ok(node);(node.props.onPress as()=>void)();};

test('FE-056 actual native Account hub exposes six scoped destinations and only authoritative compact metrics',async()=>{
 for(const messages of [{},am,om,so,ti]){const{fixture,render}=await component('owner-profile');fixture.app.t=createUiText(messages);const t=fixture.app.t,tree=render('OwnerProfile',{home});
  const destinations=[['Your showroom','showroom'],['Products','products'],['Inbox','inquiries'],['Business details','business'],['Account settings','settings'],['Support','support']];
  for(const[label,section]of destinations){const node=button(tree,t(label))!;assert.ok(node);assert.ok(Number((node.props.style as Record<string,unknown>).minHeight)>=48);press(node);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'push',route:{pathname:'/owner/[section]',params:{section,returnTo:'profile'}}});}
  const rendered=JSON.stringify(tree),visible=tree.map(node=>text(node.props.children)).join('\n');assert.ok(visible.includes(home.shop.name)&&visible.includes('@'+home.shop.handle));for(const value of ['137','19','7'])assert.ok(visible.includes(value));for(const value of ['PRIVATE_NAME','PRIVATE_EMAIL','PRIVATE_PHONE','PUBLIC_PHONE','999'])assert.ok(!rendered.includes(value),'Hub must not dump private/public contact fields or retired inquiry metrics');
  assert.ok(!button(tree,t('Preview showroom'))&&!button(tree,t('Edit page'))&&!button(tree,t('Edit account details')));
 }
});
test('FE-056 actual showroom menu opens eight focused tasks with Your showroom return semantics',async()=>{
 const{fixture,render}=await component('owner-profile'),tree=render('ShowroomMenu');for(const[label,section,view]of [['Preview showroom','page','preview'],['About the business','page','about'],['Cover photo','cover',undefined],['Business video','page','video'],['Showroom color','page','color'],['Public contact details','page','contacts'],['Showroom link','handle',undefined]]){press(button(tree,label!)!);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'push',route:{pathname:'/owner/[section]',params:{section,returnTo:'showroom',...(view?{view}:{})}}});}
 assert.ok(!button(tree,'Edit page')&&!button(tree,'Allow team editing'));for(const heading of ['Story and media','Appearance','Contact and sharing'])assert.ok(tree.some(node=>text(node.props.children)===heading));
});
test('FE-056 actual Settings is read-first and separates profile, notification controls and safe sign-out',async()=>{
 const{fixture,render}=await component('owner-business');let tree=render('Settings',{home});assert.equal(tree.some(n=>name(n)==='Field'),false);assert.ok(JSON.stringify(tree).includes('PRIVATE_EMAIL'));assert.ok(!button(tree,'Blocked businesses'),'Anonymous catalog preferences do not belong in business Account settings');press(button(tree,'Edit account details')!);assert.equal((fixture.routes.at(-1)!.route as {params:{view:string}}).params.view,'profile');press(button(tree,'Notifications')!);assert.equal((fixture.routes.at(-1)!.route as {params:{view:string}}).params.view,'notifications');
 tree=render('Settings',{home,view:'profile'});assert.equal(tree.filter(n=>name(n)==='Field').length,2);assert.ok(!button(tree,'Sign out')&&!button(tree,'Notifications'));press(button(tree,'Cancel')!);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'replace',route:{pathname:'/owner/[section]',params:{section:'settings',returnTo:'profile'}}});
 tree=render('Settings',{home,view:'notifications'});assert.equal(tree.some(n=>name(n)==='Field'),false);const alerts=tree.find(n=>name(n)==='OwnerAlerts');assert.equal(alerts?.props.inline,true);assert.equal(alerts?.props.preferencesOnly,true);
 let signouts=0;fixture.app.signOut=async()=>{signouts++;throw Error('provider logout failed');};tree=render('Settings',{home});press(button(tree,'Sign out')!);await new Promise<void>(r=>setImmediate(r));assert.equal(signouts,1);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'replace',route:'/account'});
});
test('FE-056 actual owner route dispatch preserves focused editor callbacks and denied-session privacy',async()=>{
 const{fixture,render}=await component('[section]');for(const section of ['showroom','business','settings','cover','handle','page']){fixture.params={section,returnTo:'profile',...(section==='page'?{view:'preview'}:{})};const tree=workspaceTree(render);if(section!=='page')assert.ok(button(tree,'Back to account'));if(section==='showroom')assert.ok(tree.some(n=>name(n)==='ShowroomMenu'));if(section==='business')assert.ok(tree.some(n=>name(n)==='BusinessSummary'));if(section==='settings')assert.ok(tree.some(n=>name(n)==='Settings'));if(section==='page'){const editor=tree.find(n=>name(n)==='PageEditor');assert.equal(editor?.props.initialPreview,true);assert.equal(editor?.props.backLabel,'Back to account');(editor!.props.onSaved as()=>void)();assert.equal(fixture.routes.at(-1)!.route,'/account');}}
 fixture.params={section:'business',view:'edit',returnTo:'profile'};let tree=workspaceTree(render);const business=tree.find(n=>name(n)==='BusinessForm');assert.ok(business);(business.props.onCancel as()=>void)();assert.equal(fixture.routes.at(-1)!.route,'/account','The business editor owns its Cancel control and receives the original Account destination');
 fixture.params={section:'product',id:'21',returnTo:'profile'};tree=workspaceTree(render);const product=tree.find(n=>name(n)==='ProductEditor');assert.ok(product);assert.equal(tree.find(n=>name(n)==='Screen')?.props.scroll,false,'Product editor owns the only scrolling body');assert.ok(!button(tree,'Products'),'The product editor owns its parent control rather than duplicating it above the task');const parent={kind:'replace',route:{pathname:'/owner/[section]',params:{section:'products'}}};(product.props.onCancel as()=>void)();assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),parent);(product.props.onSaved as()=>void)();assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),parent,'Product parent, Cancel and Save consistently return to Products');
 const previousLoads=fixture.loads.length;fixture.app.session=null as never;tree=render('default');assert.ok(button(tree,'Sign in'));assert.ok(!JSON.stringify(tree).includes('PRIVATE_')&&!JSON.stringify(tree).includes('Fixture Store'));assert.equal(fixture.loads.length,previousLoads);
});
test('FE-056 actual main navigation says Account for owners and Login for visitors, with no inquiries tab',async()=>{
 const{fixture,render}=await component('main-navigation');let tree=render('default');assert.ok(button(tree,'Account'));assert.ok(!button(tree,'Dashboard')&&!button(tree,'Inquiries'));fixture.app.session=null as never;tree=render('default');assert.ok(button(tree,'Login'));assert.ok(!button(tree,'Account'));
 for(const session of[null,{user:{id:'owner'}}])for(const[current,label]of[['/','Showrooms'],['/shop/fixture','Showrooms'],['/product','Showrooms'],['/featured','Featured'],['/about','About'],['/account',session?'Account':'Login'],['/owner/products',session?'Account':'Login']]){
  fixture.app.session=session as never;fixture.path=current!;tree=render('default');const tabs=tree.filter(node=>node.props.accessibilityRole==='tab');assert.equal(tabs.length,4);
  const market=tabs.find(tab=>tab.props.accessibilityLabel==='Showrooms')!;assert.ok(nodes(market).some(node=>name(node)==='Icon'&&node.props.name==='shop'),'Market uses the existing storefront icon across both discovery views');
  for(const tab of tabs){const selected=tab.props.accessibilityLabel===label;assert.equal((tab.props.accessibilityState as{selected:boolean}).selected,selected);assert.equal(tab.props['aria-selected'],selected,'Explicit DOM state agrees with native selected state');}
  press(market);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'navigate',route:'/'});
 }
});
test('FE-053 actual main navigation exposes selected tab state through installed RNWeb markup',async()=>{
 const require=createRequire(path.resolve('package.json')),React=require('react'),renderToStaticMarkup=require('react-dom/server').renderToStaticMarkup;
 const output=await build({entryPoints:['apps/mobile/src/main-navigation.tsx'],bundle:true,write:false,platform:'node',format:'cjs',external:['react','react/jsx-runtime','react-native-web'],plugins:[{name:'main-navigation-installed-web-ports',setup(b){
  b.onResolve({filter:/^(?:react-native|expo-router|react-native-safe-area-context|\.\/(?:runtime|ui|AttentionAlerts|owner-edit-navigation))$/},a=>({path:a.path,namespace:'nav-ssr-port'}));
  b.onLoad({filter:/.*/,namespace:'nav-ssr-port'},a=>({loader:'js',contents:a.path==='react-native'?`export{View,Text,Pressable}from'react-native-web';`
   :a.path==='expo-router'?`export const usePathname=()=>fixture.path,router={navigate(){throw Error('Unexpected navigation during SSR');}};`
   :a.path==='react-native-safe-area-context'?`export const useSafeAreaInsets=()=>({bottom:0});`
   :a.path==='./runtime'?`export const useApp=()=>fixture;`
   :a.path==='./ui'?`export{View as Icon}from'react-native-web';export const colors={line:'#ddd',brand:'#c43a00',muted:'#667'};`
   :a.path==='./AttentionAlerts'?`export const useOwnerAlertCount=()=>0;`
   :`export const useOwnerNavigation=()=>leave=>leave;`}));
 }}]});
 for(const messages of[{},am,om])for(const session of[null,{user:{id:'owner'}}])for(const[current,label]of[['/','Showrooms'],['/shop/fixture','Showrooms'],['/product','Showrooms'],['/featured','Featured'],['/about','About'],['/account',session?'Account':'Login'],['/owner/products',session?'Account':'Login']]){
  const fixture={t:createUiText(messages),session,path:current},module={exports:{} as{default:unknown}};vm.runInNewContext(output.outputFiles[0].text,{module,exports:module.exports,require,fixture});const markup=renderToStaticMarkup(React.createElement(module.exports.default));
  const tabs=[...markup.matchAll(/<[^>]+role="tab"[^>]*>/g)].map(match=>match[0]);const escapedLabel=fixture.t(label!).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');assert.equal(tabs.length,4);assert.equal(tabs.filter(tab=>tab.includes('aria-selected="true"')).length,1);assert.equal(tabs.filter(tab=>tab.includes('aria-selected="false"')).length,3);assert.ok(tabs.find(tab=>tab.includes('aria-selected="true"'))!.includes(`aria-label="${escapedLabel}"`),`Selected tab matches ${current}`);
 }
});
test('FE-067 native owner catalog keeps retired services private and distinguishes their status from products',async()=>{
 const{fixture,render}=await component('[section]');fixture.params={section:'products'};
 const previous=fixture.home.shop.products;
 try{Object.assign(fixture.home.shop,{products:[{id:21,name:'Retained service',kind:'service',availability:'available',published:true,media:[]},{id:22,name:'Custom table',kind:'made_to_order',availability:'limited',published:true,media:[]}]});
  const tree=workspaceTree(render);
  const visible=tree.map(node=>text(node.props.children)).join('\n');assert.ok(visible.includes('Products')&&visible.includes('Retired listing'));assert.ok(button(tree,'Add product'));assert.ok(!button(tree,'Add product or service'));assert.equal(tree.filter(node=>text(node.props.children)==='Published').length,1,'Only the tangible product retains its publication label');
  assert.equal(tree.find(node=>name(node)==='Screen')?.props.scroll,true);const photos=tree.filter(node=>name(node)==='Photo');assert.equal(photos.length,2);for(const photo of photos){assert.equal(photo.props.height,72);assert.equal(photo.props.privateImage,true);const parent=tree.find(node=>node.props.children===photo);assert.equal((parent?.props.style as Record<string,unknown>)?.width,72);}const edit=tree.filter(node=>name(node)==='Button'&&node.props.label==='Edit');assert.equal(edit.length,2);assert.ok(edit.every(node=>node.props.wrapLabel===true));press(edit[1]);assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.at(-1))),{kind:'push',route:{pathname:'/owner/[section]',params:{section:'product',id:22}}});
  const labels=tree.filter(node=>name(node)==='ProductSupply');assert.deepEqual(labels.map(node=>[node.props.kind,node.props.availability]),[['service','available'],['made_to_order','limited']]);
 }finally{fixture.home.shop.products=previous;}
});
test('FE-056 native notification preferences reuse explicit opt-in and leave the existing alert modal intact',async()=>{
 for(const enabled of [false,true]){const{fixture,render}=await component('AttentionAlerts'),commands:unknown[]=[];fixture.registered=enabled;
  fixture.attention={feed:{unread:2,items:[],preferences:{soundEnabled:false},push:{web:{available:false,publicKey:''},expo:{available:true}},enabled:{expo:true}},reload:async()=>{},save:async(body:unknown)=>{commands.push(body);return{deviceEnabled:enabled};}};
  const renderControl=(props:Record<string,unknown>)=>{const root=render('OwnerAlerts',props)[0];assert.equal(typeof root.type,'function');return nodes((root.type as(props:Record<string,unknown>)=>unknown)(root.props));};
  let tree=renderControl({inline:true,preferencesOnly:true});assert.equal(fixture.devices,0);assert.equal(commands.length,0,'Opening preferences must not request notification permission or subscribe');assert.ok(!button(tree,'Alerts')&&!button(tree,'Mark all read')&&!tree.some(n=>name(n)==='Sheet'));
  for(const effect of fixture.effects.splice(0))effect();
  await new Promise<void>(r=>setImmediate(r));
  assert.deepEqual(JSON.parse(JSON.stringify(commands)),enabled?[{action:'device_status',device:{kind:'expo',token:'fixture-device'}}]:[]);
  tree=renderControl({inline:true,preferencesOnly:true});
  press(button(tree,enabled?'Turn off notifications':'Turn on notifications')!);await new Promise<void>(r=>setImmediate(r));assert.equal(fixture.devices,enabled?0:1);
  assert.deepEqual(JSON.parse(JSON.stringify(commands.at(-1))),{action:enabled?'unsubscribe':'subscribe',device:{kind:'expo',token:'fixture-device'}});
  fixture.states=[];tree=renderControl({});assert.ok(button(tree,'Alerts'));assert.ok(tree.some(n=>name(n)==='Sheet'&&n.props.visible===false));assert.ok(button(tree,'Mark all read'),'Ordinary alert-modal acknowledgement remains separate from preferences');
 }
});


test('FE-078 authenticated legacy transport pages return to Account without loading private data',async()=>{
 const {fixture,render}=await component('[section]');
 for(const section of ['transport','transport-history']){
  fixture.params={section,id:'71',returnTo:'profile'};
  const tree=render('default');
  assert.equal(tree.length,1);
  assert.equal(tree[0].type,'Redirect');
  assert.equal(tree[0].props.href,'/account');
  assert.equal(fixture.loads.length,0);
 }
 fixture.app.session=null as never;
 assert.ok(button(render('default'),'Sign in'));
 assert.equal(fixture.loads.length,0);
});

test('FE-019 and FE-075 native communication routes load independently and return to their inbox',async()=>{
 const {fixture,render}=await component('[section]');
 for(const [section,view] of [['inquiries','Inquiries'],['support','SupportList'],['chat','OwnerChat']]){
  fixture.params={section,id:'42'};
  const tree=render('default');
  assert.ok(tree.some(node=>name(node)===view));
  assert.equal(fixture.loads.length,0,'Communication routes must not load the showroom');
 }
 press(button(render('default'),'Back to support inbox')!);
 assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.pop())),{kind:'replace',route:'/owner/support'});
 fixture.params.returnTo='support';
 press(button(render('default'),'Back to support inbox')!);
 assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.pop())),{kind:'back'});
 fixture.canGoBack=false;
 press(button(render('default'),'Back to support inbox')!);
 assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.pop())),{kind:'replace',route:'/owner/support'});
});

test('FE-053 unknown owner deep links show a recovery screen without loading a private workspace',async()=>{
 const{fixture,render}=await component('[section]');fixture.params={section:'not-a-real-section'};
 const before=fixture.loads.length,tree=render('default');
 assert.ok(tree.some(n=>name(n)==='Copy'&&n.props.children==='Page not found.'),'Unknown owner task must not produce an empty workspace');
 press(button(tree,'Back to account')!);
 assert.deepEqual(JSON.parse(JSON.stringify(fixture.routes.pop())),{kind:'replace',route:'/account'});
 assert.equal(fixture.loads.length,before,'Invalid section does not read owner/home');
});
