import assert from 'node:assert/strict';
import {test} from 'node:test';
import {build} from 'esbuild';
import vm from 'node:vm';
import type {getCachedIndependentMarketplace} from '../lib/public-discovery-cache';

async function fixture(){
 const calls:unknown[]=[],cached:unknown[]=[];let release!:()=>void;
 const wait=new Promise<void>(resolve=>{release=resolve;});
 const driver={cached,load:async(options:unknown)=>{calls.push(options);await wait;return{options};}};
 const result=await build({entryPoints:['lib/public-discovery-cache.ts'],bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'controlled-discovery-ports',setup(b){
  b.onResolve({filter:/^(?:next\/cache|\.\/(?:discovery|featured-program-settings|owner-page-runtime|owner-page-publication-runtime|producer-verification-postgres))$/},a=>({path:a.path,namespace:'port'}));
  b.onLoad({filter:/.*/,namespace:'port'},a=>({loader:'js',contents:
   a.path==='next/cache'?`export const unstable_cache=fn=>(...args)=>{driver.cached.push(args);return fn(...args);};`
   :a.path==='./discovery'?`export const getMarketplaceDiscoveryView=options=>driver.load(options),getFeaturedShowroomsView=()=>{throw Error('Unrelated Featured read');},getSponsoredShowrooms=()=>{throw Error('Unrelated sponsor read');};`
   :a.path==='./featured-program-settings'?`export const getFeaturedProgramCacheVersion=()=>{throw Error('Unrelated schedule read');};`
   :a.path==='./owner-page-runtime'?`export const ownerPageEditorEnabled=()=>false;`
   :a.path==='./owner-page-publication-runtime'?`export const runtimeCurrentPageCovers=()=>{throw Error('Unexpected cover read');};`
   :`export const withProducerMapStatus=view=>view;`}));
 }}]});
 const module={exports:{} as {getCachedIndependentMarketplace:typeof getCachedIndependentMarketplace}};
 vm.runInNewContext(result.outputFiles[0].text,{module,exports:module.exports,driver,URLSearchParams,console});
 return{read:module.exports.getCachedIndependentMarketplace,calls,cached,release:()=>release()};
}

test('BE-070 actual public adapter joins cold default and searched reads without retaining settled search results',async()=>{
 for(const options of[{scope:'products' as const},{scope:'businesses' as const,q:'cotton'},{scope:'products' as const,q:'cotton',madeToOrder:true}]){
  const f=await fixture(),jobs=Array.from({length:100},()=>f.read(options));await new Promise(resolve=>setImmediate(resolve));assert.equal(f.calls.length,1);assert.equal(f.cached.length,options.q?0:1);f.release();await Promise.all(jobs);await f.read(options);assert.equal(f.calls.length,2,'Only running work is shared by this boundary');
 }
});

test('BE-070 personal exclusions, custom readers and explicit times never join public reads',async()=>{
 for(const extra of[{excludedBusinessIds:[18]},{readPort:{all:async()=>[],get:async()=>undefined}},{now:new Date('2026-12-07T12:00:00Z')}]){
  const f=await fixture(),options={scope:'products' as const,q:'cotton',...extra};const jobs=[f.read(options),f.read(options),f.read({scope:'products',q:'cotton'})];await new Promise(resolve=>setImmediate(resolve));assert.equal(f.calls.length,3);assert.equal(f.cached.length,0);f.release();await Promise.all(jobs);
 }
});

test('BE-070 distinct public scopes, pages and filters cannot receive a sibling result',async()=>{
 const f=await fixture(),options=[{scope:'businesses' as const,q:'cotton'},{scope:'products' as const,q:'cotton'},{scope:'products' as const,q:'cotton',page:2},{scope:'products' as const,q:'cotton',madeToOrder:true},{scope:'products' as const,q:'cotton',country:'ET'},{scope:'products' as const,q:'cotton',priceListed:true}];
 const jobs=options.map(o=>f.read(o));await new Promise(resolve=>setImmediate(resolve));assert.equal(f.calls.length,options.length);f.release();const views=await Promise.all(jobs);for(let i=0;i<views.length;i++)assert.deepEqual(JSON.parse(JSON.stringify(views[i])),{options:options[i]});
});
