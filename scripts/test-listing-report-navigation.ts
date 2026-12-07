import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import * as navigation from '../lib/listing-report-navigation';
import {CatalogSafetyError} from '../lib/catalog-safety';

test('FE-082 report origin is bounded and survives related task round trips',()=>{
  const view=navigation.reportListView({status:'unassigned',q:'  የንግድ & report  ',page:'3'});
  const href=navigation.reportDetailHref(42,view);
  const url=new URL(href,'https://example.test');
  assert.equal(url.pathname,'/dashboard/reports/42');
  assert.equal(url.searchParams.get('nav_q'),'የንግድ & report');
  assert.deepEqual(navigation.relatedReportView(navigation.reportRelatedParams(view)),view);
  assert.equal(navigation.reportListHref(view),'/dashboard/reports?status=unassigned&q=%E1%8B%A8%E1%8A%95%E1%8C%8D%E1%8B%B5+%26+report&page=3');
  for(const page of ['0','-1','1.5','9999999',['2'],'https://evil.test'])assert.equal(navigation.reportListView({page}).page,undefined);
  assert.deepEqual(navigation.reportListView({status:['resolved'],q:['unsafe'],page:'1'}),{});
  assert.deepEqual(navigation.reportListView({status:'https://evil.test'}),{});
  assert.equal(navigation.reportListView({q:'x'.repeat(1000)}).q?.length,120);
  for(const id of ['0','-1','1e2','01','9007199254740992','//evil.test',[],null])assert.equal(navigation.isListingReportId(id),false);
  assert.throws(()=>navigation.reportDetailHref('https://evil.test'));
});

async function actionFixture(){
  const state={failure:null as Error|null,writes:[] as unknown[],delivery:0,revalidated:[] as string[]};
  const ports:Record<string,unknown>={
    '@/lib/listing-report-navigation':navigation,
    'next/navigation':{redirect:(url:string)=>{throw Object.assign(Error('redirect'),{url});}},
    'next/cache':{revalidatePath:(path:string)=>state.revalidated.push(path)},
    '@/lib/auth':{requireUser:async()=>({id:3,access_role:'team_member'})},
    '@/lib/listing-reports-postgres':{listingReportPort:{update:async(actor:unknown,input:unknown)=>{state.writes.push({actor,input});if(state.failure)throw state.failure;}}},
    '@/lib/attention-after':{scheduleAttentionDelivery:()=>state.delivery++},
    '@/lib/catalog-safety':{CatalogSafetyError},
  };
  const bundle=await build({entryPoints:['app/dashboard/reports/actions.ts'],bundle:true,write:false,format:'cjs',platform:'node',packages:'external',plugins:[{name:'report-action-ports',setup(b){b.onResolve({filter:/^@\//},a=>({path:a.path,external:true}));}}]});
  const module={exports:{} as {reviewReportAction:(form:FormData)=>Promise<void>}};
  vm.runInNewContext(bundle.outputFiles[0].text,{module,exports:module.exports,require:(path:string)=>ports[path],FormData,URLSearchParams,Error,String,Number,Object});
  const form=new FormData();Object.entries({id:'42',version:'7',action:'resolve',nav_status:'unassigned',nav_q:'LOCAL report',nav_page:'2',returnTo:'https://evil.test'}).forEach(([key,value])=>form.set(key,value));
  return {state,form,action:module.exports.reviewReportAction};
}
test('FE-082 report actions preserve reviewed version and filtered parent through the existing authority port',async()=>{
  const {state,form,action}=await actionFixture();
  await assert.rejects(()=>action(form),(error:unknown)=>!!error&&typeof error==='object'&&'url'in error&&error.url==='/dashboard/reports/42?saved=1&nav_status=unassigned&nav_q=LOCAL+report&nav_page=2');
  assert.deepEqual(JSON.parse(JSON.stringify(state.writes)),[{actor:{id:3,access_role:'team_member'},input:{id:'42',version:'7',action:'resolve',assignedUserId:null,administratorId:null}}]);
  assert.deepEqual(state.revalidated,['/dashboard/reports','/dashboard/reports/42']);
  assert.equal(state.delivery,0);
});
test('FE-082 conflict and authority failure do not report success or schedule delivery',async()=>{
  for(const status of [403,409]){
    const {state,form,action}=await actionFixture();form.set('action','escalate');state.failure=new CatalogSafetyError('Review the updated report.',status);
    await assert.rejects(()=>action(form),(error:unknown)=>!!error&&typeof error==='object'&&'url'in error&&String(error.url).startsWith('/dashboard/reports/42?error=Review+the+updated+report.')&&!String(error.url).includes('saved='));
    assert.equal(state.delivery,0);
  }
});
