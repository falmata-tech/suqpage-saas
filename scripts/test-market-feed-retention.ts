import assert from 'node:assert/strict';
import {after,test} from 'node:test';
import {build} from 'esbuild';
import {chromium,expect,type Browser,type Page} from '@playwright/test';

type Config={key:string;scope:string;retain:boolean;initial:boolean;initialKey:string;refreshMs?:number;active?:boolean;enabled?:boolean};
type Snapshot={ids:number[];requestedKey:string;displayedSnapshotKey:string|null;snapshotCurrent:boolean;initialLoading:boolean;updating:boolean;loading:boolean;hasMore:boolean;error:string;page:number|null;updatesAvailable:boolean};
type Probe={mount:(config?:Partial<Config>)=>void;change:(config:Partial<Config>)=>void;resolve:(index:number,ids:number[],page?:number,pages?:number)=>void;reject:(index:number)=>void;more:()=>void;retry:()=>void;snapshot:()=>Snapshot;requests:()=>Array<{params:string;aborted:boolean}>};
let browser:Browser|undefined;
after(async()=>{await browser?.close();});
const bundled=build({stdin:{loader:'tsx',resolveDir:process.cwd(),contents:`import React,{useState}from'react';import{createRoot}from'react-dom/client';import{flushSync}from'react-dom';import{useMarketFeed}from'./lib/use-market-feed';const root=createRoot(document.getElementById('root')),requests=[],initial={data:{query:'alpha'},items:[{id:1},{id:2}],page:1,pages:3,total:6};let serial=0,latest;function Feed({config}){const[state,setState]=useState(config);const load=(params,signal)=>new Promise((resolve,reject)=>requests.push({params,signal,resolve,reject}));const feed=useMarketFeed(state.key,load,state.initial?initial:undefined,state.retain?{scopeKey:state.scope,initialSnapshotKey:state.initialKey,refreshMs:state.refreshMs,active:state.active,enabled:state.enabled}:{initialSnapshotKey:state.initialKey});latest=feed;window.feedFixture.change=value=>setState(old=>({...old,...value}));return <section aria-busy={feed.loading}><output id='items'>{(feed.batch?.items||[]).map(item=>item.id).join(',')}</output></section>}window.feedFixture={mount:config=>{serial++;requests.length=0;flushSync(()=>root.render(<Feed key={serial} config={{key:'q=alpha',scope:'public',retain:true,initial:true,initialKey:'q=alpha',...config}}/>))},resolve:(index,ids,page=1,pages=3)=>{const request=requests[index];request.resolve({data:{query:new URLSearchParams(request.params).get('q')},items:ids.map(id=>({id})),page,pages,total:pages*2})},reject:index=>requests[index].reject(Error('controlled unavailable read')),more:()=>latest.loadMore(),retry:()=>latest.retry(),snapshot:()=>({ids:(latest.batch?.items||[]).map(item=>item.id),requestedKey:latest.requestedKey,displayedSnapshotKey:latest.displayedSnapshotKey,snapshotCurrent:latest.snapshotCurrent,initialLoading:latest.initialLoading,updating:latest.updating,loading:latest.loading,hasMore:latest.hasMore,error:latest.error,page:latest.batch?.page??null,updatesAvailable:latest.updatesAvailable}),requests:()=>requests.map(({params,signal})=>({params,aborted:signal.aborted}))};window.feedFixture.mount();`},bundle:true,write:false,format:'iife',platform:'browser',jsx:'automatic'});
async function boot(config:Partial<Config>={}){
 browser??=await chromium.launch({channel:'chrome',headless:true});const context=await browser.newContext({serviceWorkers:'block'}),page=await context.newPage();const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));if(config.refreshMs)await page.clock.install();await page.setContent('<main><div id="root"></div></main>');await page.addScriptTag({content:(await bundled).outputFiles[0].text});if(Object.keys(config).length)await page.evaluate(config=>(window as unknown as{feedFixture:Probe}).feedFixture.mount(config),config);return{page,close:async()=>{assert.deepEqual(errors,[]);await context.close();}};
}
const state=(page:Page)=>page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.snapshot());
const requests=(page:Page)=>page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.requests());
const count=async(page:Page,n:number)=>expect.poll(async()=>(await requests(page)).length).toBe(n);
const change=(page:Page,key:string,scope?:string)=>page.evaluate(value=>(window as unknown as{feedFixture:Probe}).feedFixture.change(value),{key,...(scope?{scope}:{})});
const resolve=(page:Page,index:number,ids:number[],pageNumber=1,pages=3)=>page.evaluate(v=>(window as unknown as{feedFixture:Probe}).feedFixture.resolve(v.index,v.ids,v.pageNumber,v.pages),{index,ids,pageNumber,pages});

test('FE-079 foreground updates are quiet and preserve deeper pages until explicit refresh',async()=>{
 const {page,close}=await boot({refreshMs:15000,active:true});
 try{
  await page.clock.runFor(15000);await count(page,1);
  assert.equal((await state(page)).loading,false);assert.deepEqual((await state(page)).ids,[1,2]);
  await resolve(page,0,[101,102]);await expect(page.locator('#items')).toHaveText('101,102');
  await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.more());await count(page,2);
  await resolve(page,1,[103,104],2);await expect(page.locator('#items')).toHaveText('101,102,103,104');
  await page.clock.runFor(15000);await count(page,3);await resolve(page,2,[201,202]);
  await expect.poll(async()=>(await state(page)).updatesAvailable).toBe(true);
  assert.deepEqual((await state(page)).ids,[101,102,103,104]);assert.equal((await state(page)).page,2);
  await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.retry());await page.clock.runFor(250);await count(page,4);
  await resolve(page,3,[201,202]);await expect(page.locator('#items')).toHaveText('201,202');assert.equal((await state(page)).updatesAvailable,false);
 }finally{await close();}
});

test('FE-079 inactive discovery panes abort pending polls and reject late or departed results',async()=>{
 const {page,close}=await boot({refreshMs:15000,active:true});
 try{
  await page.clock.runFor(15000);await count(page,1);
  await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.change({active:false}));
  await expect.poll(async()=>(await requests(page))[0].aborted).toBe(true);
  await resolve(page,0,[999]);await page.clock.runFor(60000);assert.deepEqual((await state(page)).ids,[1,2]);await count(page,1);
  await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.change({active:true}));await page.clock.runFor(15000);await count(page,2);
  await change(page,'q=new');await page.clock.runFor(250);await count(page,3);
  await resolve(page,1,[888]);await resolve(page,2,[301]);await expect(page.locator('#items')).toHaveText('301');
 }finally{await close();}
});

test('FE-065 invalid-link recovery stops pending fetches and suppresses pagination until cleared',async()=>{
 const {page,close}=await boot({enabled:false,initial:false,refreshMs:15000});
 const toggle=(enabled:boolean)=>page.evaluate(value=>(window as unknown as {feedFixture:Probe}).feedFixture.change({enabled:value}),enabled);
 try {
  await page.clock.runFor(16000);
  assert.deepEqual(await requests(page),[]);
  await toggle(true);
  await page.clock.runFor(300);
  await count(page,1);
  await toggle(false);
  await expect.poll(async()=>(await requests(page))[0].aborted).toBe(true);
  await page.evaluate(()=>(window as unknown as {feedFixture:Probe}).feedFixture.more());
  await page.clock.runFor(16000);
  assert.equal((await requests(page)).length,1);
  await toggle(true);
  await page.clock.runFor(300);
  await count(page,2);
  await resolve(page,1,[101]);
  await expect(page.locator('#items')).toHaveText('101');
 }finally{await close();}
});

test('FE-074/065 same-scope criteria retain cards with honest keys and forbid stale pagination',async()=>{
 const{page,close}=await boot();try{await expect(page.locator('#items')).toHaveText('1,2');await change(page,'q=beta');await expect.poll(async()=>(await state(page)).updating).toBe(true);assert.deepEqual((await state(page)).ids,[1,2]);assert.equal((await state(page)).displayedSnapshotKey,'q=alpha');assert.equal((await state(page)).requestedKey,'q=beta');assert.equal((await state(page)).snapshotCurrent,false);assert.equal((await state(page)).hasMore,false);await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.more());await count(page,1);assert.equal(new URLSearchParams((await requests(page))[0].params).has('page'),false);await resolve(page,0,[101,102]);await expect(page.locator('#items')).toHaveText('101,102');const s=await state(page);assert.ok(s.snapshotCurrent&&!s.loading&&!s.updating);assert.equal(s.displayedSnapshotKey,'q=beta');}finally{await close();}
});

test('FE-074/065 a late old-page response cannot merge into a new search; current pages still deduplicate',async()=>{
 const{page,close}=await boot();try{await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.more());await count(page,1);await change(page,'q=beta');await count(page,2);assert.equal((await requests(page))[0].aborted,true);await resolve(page,0,[2,3],2);await expect(page.locator('#items')).toHaveText('1,2');await resolve(page,1,[101,102]);await expect(page.locator('#items')).toHaveText('101,102');await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.more());await count(page,3);assert.equal(new URLSearchParams((await requests(page))[2].params).get('page'),'2');await resolve(page,2,[102,103],2);await expect(page.locator('#items')).toHaveText('101,102,103');}finally{await close();}
});

test('FE-074/065 environment/identity/exclusion scope changes immediately clear retained membership',async()=>{
 const{page,close}=await boot();try{await change(page,'q=beta');await count(page,1);await change(page,'q=beta','different-api-or-exclusions');await expect(page.locator('#items')).toHaveText('');await expect.poll(async()=>(await state(page)).initialLoading).toBe(true);assert.equal((await state(page)).displayedSnapshotKey,null);await count(page,2);await resolve(page,0,[900]);await expect(page.locator('#items')).toHaveText('');await resolve(page,1,[201]);await expect(page.locator('#items')).toHaveText('201');assert.ok((await state(page)).snapshotCurrent);}finally{await close();}
});

test('FE-074 failed updates retain usable content and retry without a blank or old cursor',async()=>{
 const{page,close}=await boot();try{await change(page,'q=beta');await count(page,1);await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.reject(0));await expect.poll(async()=>(await state(page)).error).not.toBe('');let s=await state(page);assert.deepEqual(s.ids,[1,2]);assert.ok(!s.loading&&!s.initialLoading&&!s.snapshotCurrent&&!s.hasMore);await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.retry());await expect.poll(async()=>(await state(page)).updating).toBe(true);assert.deepEqual((await state(page)).ids,[1,2]);await count(page,2);await resolve(page,1,[101]);await expect(page.locator('#items')).toHaveText('101');await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.retry());await count(page,3);s=await state(page);assert.ok(s.snapshotCurrent&&s.updating&&!s.initialLoading&&!s.hasMore);await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.reject(2));await expect.poll(async()=>(await state(page)).loading).toBe(false);assert.deepEqual((await state(page)).ids,[101]);}finally{await close();}
});

test('FE-074 rapid reversal admits the displayed snapshot and ignores obsolete failure',async()=>{
 const{page,close}=await boot();try{await change(page,'q=beta');await count(page,1);await change(page,'q=alpha');await expect.poll(async()=>(await state(page)).loading).toBe(false);assert.ok((await state(page)).snapshotCurrent);await page.evaluate(()=>(window as unknown as{feedFixture:Probe}).feedFixture.reject(0));await expect(page.locator('#items')).toHaveText('1,2');assert.equal((await state(page)).error,'');assert.equal((await requests(page)).length,1);}finally{await close();}
});

test('FE-074 retention stays opt-in; initial snapshots never impersonate requested criteria',async()=>{
 const plain=await boot({retain:false});try{await change(plain.page,'q=beta');await expect(plain.page.locator('#items')).toHaveText('');assert.equal((await state(plain.page)).displayedSnapshotKey,null);}finally{await plain.close();}
 const restored=await boot({key:'q=beta',initialKey:'q=alpha'});try{await expect(restored.page.locator('#items')).toHaveText('1,2');const s=await state(restored.page);assert.ok(s.updating&&!s.snapshotCurrent);assert.equal(s.displayedSnapshotKey,'q=alpha');await count(restored.page,1);await resolve(restored.page,0,[101]);await expect(restored.page.locator('#items')).toHaveText('101');}finally{await restored.close();}
 const empty=await boot({initial:false});try{await expect.poll(async()=>(await state(empty.page)).initialLoading).toBe(true);assert.deepEqual((await state(empty.page)).ids,[]);await count(empty.page,1);await resolve(empty.page,0,[],1,1);await expect.poll(async()=>(await state(empty.page)).loading).toBe(false);assert.ok((await state(empty.page)).snapshotCurrent);}finally{await empty.close();}
});
