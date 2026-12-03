import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import {build} from 'esbuild';
import {listingReportCommand,type BlockedBusiness} from '../lib/catalog-safety';
type Node={type:string|((props:Record<string,unknown>)=>unknown);props:Record<string,unknown>&{children?:unknown}};
type ReportBody={businessId:number;productId:number|null;reason:string;details:string;idempotencyKey:string};
// Actual report component with controlled native UI, clipboard and HTTP ports.
const bundle=build({entryPoints:['apps/mobile/src/CatalogSafety.tsx'],bundle:true,write:false,format:'cjs',platform:'node',plugins:[{name:'native-safety-ports',setup(b){
 b.onResolve({filter:/^(?:react(?:\/jsx-runtime)?|react-native|expo-router|expo-crypto|expo-clipboard|\.\/(?:runtime|ui|chrome|blocked-businesses))$/},a=>({path:a.path,namespace:'port'}));
 b.onLoad({filter:/.*/,namespace:'port'},a=>({loader:'js',contents:
 a.path==='react'?`export const useState=initial=>{const i=f.cursor++;if(!(i in f.slots))f.slots[i]=typeof initial==='function'?initial():initial;return[f.slots[i],next=>f.slots[i]=typeof next==='function'?next(f.slots[i]):next];},useRef=initial=>{const i=f.cursor++;return f.slots[i]||(f.slots[i]={current:initial});};export default {};`
 :a.path==='react/jsx-runtime'?`export const jsx=(type,props)=>({type,props}),jsxs=jsx,Fragment='Fragment';`
 :a.path==='react-native'?`export const View='View',Text='Text',Pressable='Pressable',Platform={OS:'android'};`
 :a.path==='expo-router'?`export const router={push:path=>f.routes.push(path)};`
 :a.path==='expo-clipboard'?`export const setStringAsync=async value=>{f.copied.push(value);return true;};`
 :a.path==='expo-crypto'?`export const randomUUID=()=> 'fixture_safety_key_'+String(++f.keys).padStart(20,'0');`
 :a.path==='./runtime'?`export const useApp=()=>({t:key=>key}),request=(path,options)=>f.request(path,options.body);`
 :a.path==='./blocked-businesses'?`export const deviceBlocking=f.android,useBlockedBusinesses=()=>({list:f.list,ready:true,busy:false,save:async change=>{if(f.fail)throw Error('Storage failure');f.list=JSON.parse(JSON.stringify(change(f.list)));}});`
 :a.path==='./chrome'?`export const Sheet='Sheet';`
 :`export const Button='Button',Copy='Copy',Field='Field',Status='Status',Chip='Chip',s={wrap:{}},colors={muted:'#667',ink:'#223',line:'#ddd'};`
 }));
}}]});
function nodes(value:unknown):Node[] {
 if(Array.isArray(value))return value.flatMap(nodes);
 if(!value||typeof value!=='object')return [];
 const node=value as Node;
 return typeof node.type==='function'?nodes(node.type(node.props)):[node,...nodes(node.props.children)];
}
const business:BlockedBusiness={id:7,handle:'fixture-business',name:'Literal business'};
const style=(node:Node)=>Object.assign({},...[node.props.style].flat().filter(Boolean))as Record<string,unknown>;
const press=(node:Node)=>{assert.ok(node);(node.props.onPress as()=>void)();};
const button=(tree:Node[],name:string)=>{const result=tree.find(n=>n.props.label===name||n.props.accessibilityLabel===name);assert.ok(result,name);return result;};
const plain=<T>(value:T):T=>JSON.parse(JSON.stringify(value));
const flush=async()=>{await new Promise<void>(resolve=>setImmediate(resolve));};
function deferred(){let resolve!:()=>void,reject!:(error:Error)=>void;const promise=new Promise<void>((done,fail)=>{resolve=done;reject=fail;});return{promise,resolve,reject};}
async function setup(productId?:number,android=false){
 const f={android,list:[] as BlockedBusiness[],routes:[] as string[],fail:false,cursor:0,slots:[]as unknown[],keys:0,copied:[] as string[],requests:[]as Array<{path:string;body:ReportBody}>,reportGate:null as ReturnType<typeof deferred>|null,
 async request(path:string,body:ReportBody){this.requests.push({path,body:plain(body)});if(this.reportGate)await this.reportGate.promise;return{receipt:'4bc6ea1efd3a44258bb4a03005697fcd'};}};
 const module={exports:{}as{CatalogSafety:(props:Record<string,unknown>)=>Node}};vm.runInNewContext((await bundle).outputFiles[0].text,{module,exports:module.exports,f,Error});
 return{f,render:()=>{f.cursor=0;return nodes(module.exports.CatalogSafety({business,productId,children:{type:'Listing',props:{}}}));}};
}

test('FE-063 Expo web has only the footer report action and Cancel sends no report',async()=>{
 const app=await setup(31);let tree=app.render();const entry=button(tree,'Report product');
 assert.ok(tree.indexOf(entry)>tree.findIndex(node=>node.type==='Listing'));
 assert.ok(Number(style(entry).minHeight)>=48&&Number(style(entry).minWidth)>=48);
 assert.equal(tree.filter(node=>node.type==='Pressable').length,1);
 press(entry);tree=app.render();assert.equal(tree.find(node=>node.type==='Sheet')!.props.title,'Report product');
 assert.ok(!tree.some(node=>/block business/i.test(String(node.props.label))));
 const send=button(tree,'Send report');
 press(button(tree,'Cancel'));assert.equal(app.render().find(node=>node.type==='Sheet')!.props.visible,false);
 press(send);await flush();
 assert.deepEqual(app.f.requests,[]);
});

test('FE-063 Android footer block explains device scope, cancels, retries a failed save and restores the listing',async()=>{
 const app=await setup(31,true);
 let tree=app.render();
 const listing=tree.findIndex(node=>node.type==='Listing');
 const block=button(tree,'Block business');
 assert.ok(tree.indexOf(block)>listing&&tree.indexOf(button(tree,'Report product'))>listing);
 assert.ok(Number(style(block).minHeight)>=48&&Number(style(block).minWidth)>=48);
 press(block);
 tree=app.render();
 assert.ok(tree.some(node=>node.type==='Copy'&&node.props.children==='This block applies only on this device.'));
 press(button(tree,'Cancel'));
 assert.deepEqual(app.f.list,[]);
 press(button(app.render(),'Block business'));
 app.f.fail=true;
 press(app.render().find(node=>node.type==='Button'&&node.props.label==='Block business')!);
 await flush();
 tree=app.render();
 assert.ok(tree.some(node=>node.type==='Status'&&node.props.error==='Could not save blocked businesses. Try again.'));
 assert.deepEqual(app.f.list,[]);
 app.f.fail=false;
 press(tree.find(node=>node.type==='Button'&&node.props.label==='Block business')!);
 await flush();
 tree=app.render();
 assert.ok(!tree.some(node=>node.type==='Listing'||node.props.accessibilityLabel==='Report product'));
 press(button(tree,'Blocked businesses'));
 assert.deepEqual(app.f.routes,['/blocked-businesses']);
 assert.deepEqual(plain(app.f.list),[business]);
 press(button(tree,'Unblock business'));
 await flush();
 assert.ok(app.render().some(node=>node.type==='Listing'));
 assert.deepEqual(app.f.requests,[]);
});

test('FE-063 S134 report failure preserves draft/replay key and a successful retry never changes preferences',async()=>{
 const app=await setup(31);app.f.reportGate=deferred();let tree=app.render();press(button(tree,'Report product'));tree=app.render();(button(tree,'Details (optional)').props.onChangeText as(value:string)=>void)('Literal report detail');tree=app.render();const send=button(tree,'Send report');press(send);press(send);tree=app.render();assert.equal(app.f.requests.length,1);assert.equal(button(tree,'Details (optional)').props.editable,false);assert.equal(button(tree,'Sending…').props.disabled,true);assert.equal(button(tree,'Cancel').props.disabled,true);const first=plain(app.f.requests[0]);assert.equal(first.path,'reports');assert.deepEqual(listingReportCommand(first.body),first.body);
 app.f.reportGate.reject(Error('Unable to connect'));await flush();tree=app.render();assert.equal(button(tree,'Details (optional)').props.value,'Literal report detail');const failure=tree.find(n=>n.type==='Status'&&n.props.error==='Unable to connect');assert.ok(failure);app.f.reportGate=null;(failure.props.retry as()=>void)();await flush();tree=app.render();assert.deepEqual(app.f.requests[1],first);assert.equal(tree.find(n=>n.type==='Sheet')!.props.title,'Report received.');
 press(button(tree,'Copy reference'));await flush();assert.deepEqual(app.f.copied,['RPT-4BC6EA1E']);
 tree=app.render();assert.ok(tree.some(n=>n.type==='Copy'&&n.props.children==='Reference copied.'));
 press(button(tree,'Done'));assert.equal(app.render().find(n=>n.type==='Sheet')!.props.visible,false);
});

test('FE-063 S134 editing a failed report creates a fresh command key and clears obsolete retry feedback',async()=>{
 const app=await setup();app.f.reportGate=deferred();let tree=app.render();press(button(tree,'Report business'));tree=app.render();press(button(tree,'Send report'));app.f.reportGate.reject(Error('Unable to connect'));await flush();tree=app.render();const first=app.f.requests[0];(button(tree,'Details (optional)').props.onChangeText as(value:string)=>void)('A different report draft');tree=app.render();assert.ok(!tree.some(n=>n.type==='Status'&&n.props.error));app.f.reportGate=null;press(button(tree,'Send report'));await flush();assert.equal(app.f.requests[1].body.details,'A different report draft');assert.notEqual(app.f.requests[1].body.idempotencyKey,first.body.idempotencyKey);assert.equal(app.f.requests[1].body.productId,null);
});
