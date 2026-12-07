import assert from 'node:assert/strict';
import {test} from 'node:test';
import vm from 'node:vm';
import {build} from 'esbuild';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createRequire} from 'node:module';

type Node={type:unknown;props:Record<string,unknown>};
const approved='africmade.support@gmail.com',deletion=`mailto:${approved}?subject=AfricMade%20account%20deletion%20request`;
async function load(entry:string,native=false){
 const state={error:'',opened:[] as string[]};
 const ports:Record<string,unknown>={
  '@/lib/i18n/server':{getUiText:async()=>(s:string,p:Record<string,string>={})=>s.replace(/\{(\w+)\}/g,(_,k)=>p[k]||'')},
  '@/lib/public-seo':{publicSeoUrl:(p:string)=>'https://africmade.com'+p},
  'next/link':{__esModule:true,default:({href,children}:Record<string,unknown>)=>React.createElement('a',{href:href as string},children as React.ReactNode)},
  '../src/runtime':{useApp:()=>({t:(s:string)=>s})},
  '../src/PublicSiteFooter':{__esModule:true,default:'Footer'},
  '../src/ui':{Screen:'Screen',Card:'Card',Copy:'Copy',Button:'Button',Status:'Status',colors:{ink:'#202426'},openLink:async(url:string)=>{state.opened.push(url);throw Error('No email app');}},
  'react-native':{Text:'Text'},
 };
 if(native){ports.react={useState:()=>[state.error,(s:string)=>{state.error=s;}],default:{}};ports['react/jsx-runtime']={jsx:(type:unknown,props:unknown)=>({type,props}),jsxs:(type:unknown,props:unknown)=>({type,props})};}
 const built=await build({entryPoints:[entry],bundle:true,write:false,platform:'node',format:'cjs',packages:'external',plugins:[{name:'public-contact-ports',setup(b){
  b.onResolve({filter:/^@\//},a=>a.path==='@/lib/platform-contact'?undefined:({path:a.path,external:true}));
  if(native)b.onResolve({filter:/^\.\.\/src\//},a=>({path:a.path,external:true}));
 }}]});
 const module={exports:{} as{default:()=>Node|Promise<React.ReactNode>}};
 vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,require:(p:string)=>ports[p]||createRequire(import.meta.url)(p)});return{state,page:module.exports.default};
}
function flatten(n:unknown):Node[]{if(!n||typeof n!=='object')return[];const node=n as Node;return[node,...[node.props?.children].flat(Infinity).flatMap(flatten)];}
test('FE-070 rendered web deletion and privacy instructions use the approved public support recipient',async()=>{
 const {page}=await load('app/(public)/account-deletion/page.tsx'),html=renderToStaticMarkup(await page() as React.ReactNode);
 assert.ok(html.includes(`href="${deletion}"`));assert.ok(html.includes(`>${approved}</a>`));assert.ok(!html.includes('falmata.dawano@gmail.com'));
 const privacy=await load('app/(public)/privacy/page.tsx'),copy=renderToStaticMarkup(await privacy.page() as React.ReactNode);assert.ok(copy.includes(approved));assert.ok(!copy.includes('falmata.dawano@gmail.com'));
});
test('FE-070 actual native deletion action composes to the displayed recipient and recovers from a missing email handler',async()=>{
 const{page,state}=await load('apps/mobile/app/account-deletion.tsx',true);let tree=page() as Node;let nodes=flatten(tree);assert.ok(nodes.some(n=>n.type==='Text'&&n.props.children===approved));
 const action=nodes.find(n=>n.props.label==='Email deletion request')!;(action.props.onPress as()=>void)();await new Promise<void>(resolve=>setImmediate(resolve));assert.deepEqual(state.opened,[deletion]);tree=page() as Node;nodes=flatten(tree);assert.ok(nodes.some(n=>n.props.error==='Could not open your email app. Send your request to the address below.'));
});
