import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import path from 'node:path';

type Element={type:string;props:Record<string,unknown>&{children?:unknown}};
const elements=(node:unknown):Element[]=>!node||typeof node!=='object'?[]:[node as Element,...[(node as Element).props.children].flat().flatMap(elements)];
const text=(node:unknown):string=>node===null||node===undefined?'':typeof node!=='object'?String(node):[(node as Element).props.children].flat().map(text).join('');
class EditorFormData extends FormData {constructor(input?:{values:Record<string,string>}){super();for(const [key,value]of Object.entries(input?.values||{}))this.set(key,value);}}

for(const component of ['OwnerBusinessForm','HandleSettingsForm','AccountProfileForm'])test(`FE-056 ${component} retains input, bounds duplicate submissions and recovers from a rejected save`,async()=>{
  const state={values:[] as unknown[],refs:[] as {current:unknown}[],cursor:0,refCursor:0,acceptedExits:0};
  const built=await build({entryPoints:[`components/${component}.tsx`],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'editor-ports',setup(b){
    b.onResolve({filter:/^next\/navigation$/},()=>({path:path.resolve('node_modules/next/dist/client/components/unstable-rethrow.browser.js')}));
    b.onResolve({filter:/^(react(?:\/jsx-runtime)?|next\/link|@\/lib\/i18n\/ui|\.\/(CountrySelect|PlaceSearch|CategorySelect|HandleField|OwnerLocationPicker|LocationVisibilityChoices|LoadingBar|useFormExitGuard))$/},a=>({path:a.path,namespace:'ports'}));
    b.onLoad({filter:/.*/,namespace:'ports'},a=>({loader:'js',contents:a.path==='react'?`export const useState=initial=>{const i=state.cursor++;if(!(i in state.values))state.values[i]=initial;return[state.values[i],value=>state.values[i]=value]},useRef=initial=>{const i=state.refCursor++;return state.refs[i]||(state.refs[i]={current:initial})};`
      :a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx,Fragment='Fragment';`
      :a.path==='@/lib/i18n/ui'?`export const useUiText=()=>s=>s;`
      :a.path==='./useFormExitGuard'?`export default ()=>({confirmation:null,markSaved(){},allowExit(){state.acceptedExits++;},requestExit(){}});`
      :`export default '${a.path.split('/').at(-1)}';`}));
  }}]});
  const module={exports:{} as {default:(props:Record<string,unknown>)=>Element}};vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,state,FormData:EditorFormData,Date,navigator:{}});
  let reject:(error:Error)=>void=()=>{},resolve:(result:unknown)=>void=()=>{},calls=0;
  const action=async(form:FormData)=>{calls++;assert.equal(form.get('name'),'Retained QA business');return new Promise((yes,no)=>{resolve=yes;reject=no;});};
  const place={id:'qa-city',name:'Nairobi',countryCode:'KE',region:'Nairobi',latitude:-1.2921,longitude:36.8219};
  const props=component==='OwnerBusinessForm'?{setup:{business:{name:'Retained QA business',logo_path:'',content_version:1},proposal:{version:1,country_code:'ET',city:'Addis Ababa',region:'Addis Ababa',location_mode:'area'},location:{country_code:'KE',city:place.name,region:place.region,place_id:place.id,location_mode:'area',latitude:null,longitude:null},existing:null,place,category:'home-living'},action}:{settings:{handle:'qa-business',contentVersion:1,nextChangeAt:0},businessId:1,action};
  if(component==='AccountProfileForm')Object.assign(props,{name:'Retained QA business',email:'qa@example.invalid',phone:'+12025550123',returnTo:'account'});
  const render=()=>{state.cursor=0;state.refCursor=0;return module.exports.default(props);};
  let root=render();if(component==='HandleSettingsForm'){(elements(root).find(n=>n.type==='HandleField')!.props.onReady as(value:boolean)=>void)(true);root=render();}
  if(component==='OwnerBusinessForm'){
    assert.equal(elements(root).find(n=>n.type==='CountrySelect')?.props.value,'KE','Applied country replaces the reviewed historical proposal');
    assert.equal(elements(root).find(n=>n.type==='PlaceSearch')?.props.value,'Nairobi','The editor shows the effective applied city');
    assert.equal(elements(root).find(n=>n.type==='input'&&n.props.name==='locationVersion')?.props.value,1,'Original proposal version remains the concurrency token');
  }
  const values={name:'Retained QA business'},form={values};
  const submit=(tree:Element)=>component==='AccountProfileForm'?(tree.props.action as(form:FormData)=>Promise<void>)(new EditorFormData(form)):(tree.props.onSubmit as(event:unknown)=>Promise<void>)({preventDefault(){},currentTarget:form});
  const pending=submit(root);let current=render();const saving=current;
  reject(new Error('private provider/token details'));await assert.doesNotReject(pending,'A rejected save must remain inside the editor as a recoverable localized error');current=render();
  assert.equal(saving.props['aria-busy'],true,'Saving must be announced while the action is pending');
  assert.equal(elements(saving).find(n=>n.type==='button'&&(text(n)==='Saving...'||text(n)==='Save business details'))?.props.disabled,true,'Pending saves must disable their primary action');
  const cancel=elements(saving).find(n=>n.type==='button'&&text(n)==='Cancel');assert.ok(cancel,'Every focused editor pairs Save with Cancel');assert.equal(cancel.props.disabled,true,'Cancel cannot abandon a pending write');
  if(component==='HandleSettingsForm')assert.equal(elements(saving).find(n=>n.type==='fieldset')?.props.disabled,true,'The complete link input group is locked while its command is pending');
  assert.equal(state.acceptedExits,0,'A failed command cannot authorize leaving the dirty editor');
  assert.equal(current.props['aria-busy'],false);assert.equal(text(elements(current).find(n=>n.props.role==='alert')),'Unable to connect. Please try again.');
  assert.ok(!JSON.stringify(current).includes('private provider/token details'));assert.equal(values.name,'Retained QA business');
  const retry=submit(current);assert.equal(calls,2,'An explicit retry is available after the failure');await submit(current);assert.equal(calls,2,'An immediate repeated submit must not create a second command');resolve({error:'This page has newer saved changes. Reload before saving.'});await retry;
  assert.equal(text(elements(render()).find(n=>n.props.role==='alert')),'This page has newer saved changes. Reload before saving.');
  if(component==='HandleSettingsForm'){const legacy=submit(render());resolve({error:'This handle is already taken. Choose another.'});await legacy;assert.equal(text(elements(render()).find(n=>n.props.role==='alert')),'This link name is already in use. Choose another.','Installed-client error keys receive the current interface wording without changing the wire contract');}
  const redirect=Object.assign(new Error('NEXT_REDIRECT'),{digest:'NEXT_REDIRECT;replace;/dashboard/profile?saved=business;307;'});const navigation=submit(render());reject(redirect);await assert.rejects(navigation,error=>error===redirect,'Successful framework redirects must retain their control flow');
  assert.equal(render().props['aria-busy'],false,'Redirect cleanup releases the pending guard');assert.equal(state.acceptedExits,1,'Only a successful framework redirect bypasses the dirty-exit dialog');
});

test('FE-051 current link is distinct from an available replacement, while signup still accepts its first available name',async()=>{
  const built=await build({entryPoints:['components/HandleField.tsx'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'link-field-ports',setup(b){
    b.onResolve({filter:/^(react(?:\/jsx-runtime)?|lucide-react|@\/lib\/i18n\/ui)$/},a=>({path:a.path,namespace:'ports'}));
    b.onLoad({filter:/.*/,namespace:'ports'},a=>({loader:'js',contents:a.path==='react'?`export const useState=v=>fixture.state(v),useEffect=(fn,deps)=>fixture.effect(fn,deps);`:a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx,Fragment='Fragment';`:a.path==='lucide-react'?`export const Check='Check',X='X',LoaderCircle='LoaderCircle';`:`export const useUiText=()=>s=>s;`}));
  }}]});
  for(const currentHandle of ['saved-link','']){
    const fixture={values:[] as unknown[],deps:[] as unknown[][],effects:[] as (()=>void)[],timers:[] as (()=>Promise<void>)[],cursor:0,effectCursor:0,changed:false,ready:[] as boolean[],requests:[] as string[],
      state(initial:unknown):[unknown,(value:unknown)=>void]{const i=this.cursor++;if(!(i in this.values))this.values[i]=initial;return[this.values[i],value=>{const next=typeof value==='function'?(value as(v:unknown)=>unknown)(this.values[i]):value;this.changed||=!Object.is(next,this.values[i]);this.values[i]=next;}];},
      effect(fn:()=>void,deps:unknown[]){const i=this.effectCursor++,prior=this.deps[i];if(!prior||deps.some((v,j)=>!Object.is(v,prior[j]))){this.deps[i]=deps;this.effects.push(fn);}},
    };
    const module={exports:{} as {default:(props:unknown)=>Element}},props={currentHandle,onReady:(value:boolean)=>fixture.ready.push(value)};
    vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,fixture,AbortController,AbortSignal,window:{setTimeout:(fn:()=>Promise<void>)=>{fixture.timers.push(fn);return fixture.timers.length;},clearTimeout(){}},fetch:async(url:string)=>{fixture.requests.push(url);return {ok:true,json:async()=>({handle:'new-link',available:true})};}});
    const render=()=>{let tree!:Element;for(let n=0;n<8;n++){fixture.cursor=0;fixture.effectCursor=0;fixture.changed=false;tree=module.exports.default(props);for(const effect of fixture.effects.splice(0))effect();if(!fixture.changed)return tree;}throw Error('Link field did not settle');};
    let tree=render();assert.equal(fixture.ready.at(-1),false);assert.equal(fixture.requests.length,0);
    if(currentHandle){assert.match(text(tree),/Current link/);assert.doesNotMatch(text(tree),/Available/);const input=elements(tree).find(n=>n.type==='input')!;(input.props.onChange as(event:unknown)=>void)({target:{value:'@SAVED-LINK'}});tree=render();assert.equal(fixture.ready.at(-1),false,'Canonical spelling of the current name is not a replacement');}
    (elements(tree).find(n=>n.type==='input')!.props.onChange as(event:unknown)=>void)({target:{value:'new-link'}});tree=render();assert.equal(fixture.ready.at(-1),false,'Changing text cannot reuse an earlier availability result');
    await fixture.timers.at(-1)!();tree=render();assert.equal(fixture.ready.at(-1),true);assert.match(text(tree),/Available/);assert.equal(fixture.requests.length,1);assert.match(fixture.requests[0],/handle=new-link$/);
  }
});
