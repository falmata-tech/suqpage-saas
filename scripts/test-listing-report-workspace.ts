import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {canReviewListings,type ListingReport} from '../lib/listing-reports';
import {listingReportReference} from '../lib/catalog-safety';
import * as navigation from '../lib/listing-report-navigation';
import type {SessionUser} from '../lib/types';

async function fixture(){
  const item:ListingReport={id:42,receipt:'abcdef00-1234-4321-abcd-123456789012',businessId:7,productId:8,handle:'fixture',businessName:'Fixture workshop',productName:'Fixture product',reason:'Other',details:'LOCAL synthetic report',status:'open',version:3,assignedUserId:null,assignedName:null,createdAt:1,updatedAt:1,escalatedAt:null,administratorId:null,administratorName:null};
  const state={actor:{id:2,access_role:'platform_admin'} as SessionUser,item,reads:0,rosters:0,refresh:[] as boolean[]};
  const shell=({children}:{children:React.ReactNode})=>React.createElement('main',{},children);
  const ports:Record<string,unknown>={
    react:React,'react/jsx-runtime':await import('react/jsx-runtime'),
    'next/link':({children,...props}:React.ComponentProps<'a'>)=>React.createElement('a',props,children),
    'next/navigation':{redirect:(url:string)=>{throw Object.assign(Error('redirect'),{url});},notFound:()=>{throw Error('not found');}},
    '@/lib/auth':{requireUser:async()=>state.actor},
    '@/lib/i18n/server':{getUiText:async()=>(value:string)=>value},
    'next-intl/server':{getLocale:async()=>'en'},
    '@/lib/catalog-safety':{listingReportReference},
    '@/lib/listing-reports':{canReviewListings},
    '@/lib/listing-report-navigation':navigation,
    '@/lib/listing-reports-postgres':{listingReportPort:{list:async()=>{state.reads++;return {items:[state.item],page:1,total:1,pageSize:12,totalPages:1};},assignees:async()=>{state.rosters++;return [{id:4,name:'Support fixture'}];},administrators:async()=>{state.rosters++;return [{id:2,name:'Admin fixture'}];}}},
    '@/components/DashboardShell':shell,
    '@/components/CollectionToolbar':({children}:{children:React.ReactNode})=>React.createElement('form',{method:'GET'},children),
    '@/components/PaginationNav':()=>null,
    '@/components/SupportThreadRefresh':({active}:{active:boolean})=>{state.refresh.push(active);return null;},
    '@/app/dashboard/reports/actions':{reviewReportAction:async()=>{}},
  };
  const compiled=await build({entryPoints:['components/ListingReportWorkspace.tsx'],bundle:true,write:false,platform:'node',format:'cjs',packages:'external',plugins:[{name:'report-render-ports',setup(b){b.onResolve({filter:/^@\/|\.module\.css$/},a=>({path:a.path,external:true}));}}]});
  const module={exports:{} as {default:(props:{id?:string;query:Record<string,string>})=>Promise<React.ReactNode>}};
  vm.runInNewContext(compiled.outputFiles[0].text,{module,exports:module.exports,require:(path:string)=>path.endsWith('.css')?{}:ports[path],URLSearchParams,Date,Error,Object,String});
  return {state,render:async(id?:string)=>renderToStaticMarkup(await module.exports.default({id,query:{nav_status:'unassigned',nav_q:'LOCAL record',nav_page:'2'}}))};
}
test('FE-082 queue offers a review entry without exposing moderation forms or fetching rosters',async()=>{
  const {state,render}=await fixture(),html=await render();
  assert.match(html,/View details/);assert.match(html,/href="\/dashboard\/reports\/42/);
  for(const label of ['Claim report','Mark resolved','Dismiss report','Request removal review','name="version"'])assert.ok(!html.includes(label),label);
  assert.equal(state.rosters,0);assert.deepEqual(state.refresh,[true]);
});
test('FE-082 record separates decision and disclosures, preserving reviewed version and related task origin',async()=>{
  const {state,render}=await fixture(),html=await render('42');
  assert.match(html,/<h1>Report details<\/h1>/);assert.match(html,/<summary>Assignment<\/summary>/);
  assert.match(html,/<summary>Platform administrator<\/summary>/);assert.match(html,/name="version" value="3"/);
  assert.match(html,/report_nav_status=unassigned/);assert.match(html,/report_nav_q=LOCAL\+record/);assert.match(html,/report_nav_page=2/);
  assert.deepEqual(state.refresh,[false],'A decision is bound to the reviewed version, not a silently refreshed form');
});
test('FE-082 support agent claims first; assigned record owns its decision; terminal record is read only',async()=>{
  const {state,render}=await fixture();state.actor={...state.actor,access_role:'team_member',staff_queue_scope:'support'};
  let html=await render('42');assert.match(html,/Claim report/);assert.ok(!html.includes('Choose a decision'));
  state.item.assignedUserId=state.actor.id;state.item.assignedName='Support fixture';html=await render('42');assert.match(html,/Choose a decision/);assert.ok(!html.includes('Claim report'));
  state.item.status='dismissed';html=await render('42');assert.ok(!html.includes('<form'));
});
test('FE-082 denied owner and transport-only roles cannot read report details or staff rosters',async()=>{
  for(const actor of [{access_role:'client' as const},{access_role:'team_member' as const,staff_queue_scope:'transport' as const}]){
    const {state,render}=await fixture();state.actor={...state.actor,...actor};
    await assert.rejects(()=>render('42'),error=>!!error&&typeof error==='object'&&'url'in error&&error.url==='/dashboard');assert.equal(state.reads,0);assert.equal(state.rosters,0);
  }
});
