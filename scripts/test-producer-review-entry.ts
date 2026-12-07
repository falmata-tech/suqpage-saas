import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import {ProducerVerificationError,canReviewProducers} from '../lib/producer-verification';

type Element={type:unknown;props:{children?:unknown;href?:string}};
function flatten(node:unknown):Element[]{if(!node||typeof node!=='object')return[];const n=node as Element;return[n,...[n.props?.children].flat(Infinity).flatMap(flatten)];}
async function fixture(){
 const state={error:new ProducerVerificationError('Private case details',403) as Error};
 const ports:Record<string,unknown>={
  '@/lib/auth':{requireUser:async()=>({id:7,access_role:'team_member',staff_queue_scope:'support'})},
  '@/lib/i18n/server':{getUiText:async()=>(s:string)=>s},
  'next-intl/server':{getLocale:async()=>'en'},
  '@/lib/producer-verification':{ProducerVerificationError,canReviewProducers},
  '@/lib/producer-verification-postgres':{browseProducerVerifications:async()=>{throw state.error;}},
  'next/navigation':{redirect:()=>{throw Error('Unexpected redirect');}},
  'next/link':{default:'a'},'@/components/DashboardShell':{default:'main'},
  'react/jsx-runtime':{jsx:(type:unknown,props:unknown)=>({type,props}),jsxs:(type:unknown,props:unknown)=>({type,props})},
 };
 const built=await build({entryPoints:['app/dashboard/verification/page.tsx'],bundle:true,write:false,format:'cjs',platform:'node',packages:'external',plugins:[{name:'review-entry-ports',setup(b){b.onResolve({filter:/^@\//},a=>({path:a.path,external:true}));}}]});
 const module={exports:{} as{default:(p:{searchParams:Promise<Record<string,string>>})=>Promise<Element>}};
 vm.runInNewContext(built.outputFiles[0].text,{module,exports:module.exports,require:(p:string)=>ports[p]||(p.startsWith('@/')?{}:createRequire(import.meta.url)(p))});return{state,page:module.exports.default};
}

test('FE-080 denied reviewer entry gives a private localized recovery view and safe support return',async()=>{
 const {page}=await fixture();const tree=await page({searchParams:Promise.resolve({case:'23'})}),nodes=flatten(tree);
 assert.ok(nodes.some(n=>n.type==='h1'&&n.props.children==='Producer verification'));
 assert.ok(nodes.some(n=>n.props.href==='/dashboard/support'));
 const text=JSON.stringify(tree);assert.ok(text.includes('Ask an administrator'));assert.ok(!text.includes('Private case details'));
 assert.ok(!nodes.some(n=>n.type==='form'),'Denied actors receive no case actions');
});
test('FE-080 unexpected verification read failures retain the error boundary',async()=>{
 const {state,page}=await fixture();state.error=new Error('Transient database failure');await assert.rejects(()=>page({searchParams:Promise.resolve({})}),e=>e===state.error);
 state.error=new ProducerVerificationError('Bad input',400);await assert.rejects(()=>page({searchParams:Promise.resolve({})}),e=>e===state.error);
});
