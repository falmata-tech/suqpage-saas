import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import {chromium,expect,type BrowserContext,type BrowserContextOptions,type Page} from '@playwright/test';
import {createRequire} from 'node:module';
import {createClient} from '@supabase/supabase-js';
import {createServerClient,type CookieOptions} from '@supabase/ssr';
import {createPostgresPool,postgresRuntimeConfig} from '../lib/postgres-runtime';
import {curatedManifestForLegacyDesign} from '../lib/showroom-manifests';
import {STARTER_VIDEO_REF,starterPage} from '../lib/business-starter';
import {closePostgresRuntimeForTests} from '../lib/postgres-runtime-services';
import {updateSupportAgentSetting,reassignSupportConversation,getSupportConversation} from '../lib/support';
import type {SessionUser} from '../lib/types';
import {browserCaptureTarget} from '../tests/acceptance/disposable-target';
type MapTileFixture={fixtureId:string;servedCount():number;externalCount():number;assertNoExternalRequests():void};
const {installMapTileFixture}=createRequire(path.resolve('package.json'))('./scripts/testing/map-tile-fixture.mjs') as {
 installMapTileFixture(context:BrowserContext):Promise<MapTileFixture>;
};
async function main(){
 const base = process.env.SUQPAGE_TEST_BASE_URL || 'http://127.0.0.1:3102';
 const { provider, database: target, disposable } = browserCaptureTarget(base);
 const pool=createPostgresPool(postgresRuntimeConfig({SUQPAGE_POSTGRES_URL:target.href})!);
 const auth=createClient(provider.origin,process.env.SUQPAGE_SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
 const browser=await chromium.launch(process.env.SUQPAGE_QA_GOOGLE_CHROME==='1'?{channel:'chrome',headless:false}:{}),ids:number[]=[],providerIds:string[]=[],dir=process.env.SUQPAGE_TEST_SCREENSHOT_DIR||'.local/video-request-review';fs.mkdirSync(dir,{recursive:true});let businessId:number|undefined;
 const tileFixtures:MapTileFixture[]=[];
 async function fixtureContext(options:BrowserContextOptions={}){const context=await browser.newContext({...options,serviceWorkers:'block'});tileFixtures.push(await installMapTileFixture(context));return context;}
 const handle=`video-review-${crypto.randomBytes(5).toString('hex')}`;
 const tikTok=process.env.SUQPAGE_TEST_PRODUCT_VIDEO_PROVIDER==='tiktok';
 const approvedUrl=tikTok?'https://www.tiktok.com/@scout2015/video/6718335390845095173':'https://www.youtube.com/watch?v=aqz-KE-bpKQ';
 const approvedRef=tikTok?'tiktok:6718335390845095173':'youtube:aqz-KE-bpKQ';
 let phase='fixture';
 const mark=(value:string)=>{phase=value;fs.writeFileSync(`${dir}/phase.json`,JSON.stringify({phase,at:new Date().toISOString()}),{mode:0o600});};
 async function login(role:'client'|'operations_manager'){
  const email=`video-${role}-${crypto.randomUUID()}@example.test`,made=await auth.auth.admin.createUser({email,email_confirm:true});assert.ok(!made.error&&made.data.user);providerIds.push(made.data.user.id);
  const id=Number((await pool.query("INSERT INTO users(email,password_hash,name,role,business_id,must_change_password) VALUES($1,'unused',$2,$3,$4,0) RETURNING id",[email,role==='client'?'Video review owner':'Video review staff',role==='client'?'owner':'admin',role==='client'?businessId:null])).rows[0].id);ids.push(id);
  await pool.query('INSERT INTO user_access_profiles(user_id,access_role) VALUES($1,$2)',[id,role]);await pool.query("INSERT INTO auth_identity_links(user_id,provider,provider_user_id,email_at_link,created_at) VALUES($1,'supabase',$2,$3,$4)",[id,made.data.user.id,email,Date.now()]);
  const link=await auth.auth.admin.generateLink({type:'magiclink',email});assert.ok(!link.error&&link.data.properties.email_otp);
  const cookies:Array<{name:string;value:string;options:CookieOptions}>=[];
  const client=createServerClient(provider.origin,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,{cookies:{getAll:()=>[],setAll:v=>{cookies.push(...v);}}});assert.ok(!(await client.auth.verifyOtp({email,token:link.data.properties.email_otp,type:'email'})).error);
  const context=await fixtureContext();context.setDefaultNavigationTimeout(30000);context.setDefaultTimeout(15000);await context.addCookies(cookies.map(({name,value})=>({name,value,url:base,sameSite:'Lax' as const})));return {page:await context.newPage(),id};
 }
 try{
  businessId=Number((await pool.query("INSERT INTO businesses(handle,name,design_key,design_manifest_json,status,hero_image_path,process_video_ref) VALUES($1,'Video review business','composition',$2,'active',$3,$4) RETURNING id",[handle,JSON.stringify(curatedManifestForLegacyDesign('novatech')),starterPage.heroImage,STARTER_VIDEO_REF])).rows[0].id);
  const productId=Number((await pool.query("INSERT INTO products(business_id,name,slug,description,image_path,video_ref) VALUES($1,'Example product','example-product','Product video request review',$2,$3) RETURNING id",[businessId,starterPage.heroImage,STARTER_VIDEO_REF])).rows[0].id);
  mark('owner authentication');const owner=await login('client');mark('staff authentication');const staff=await login('operations_manager');
  const staffUser:SessionUser={id:staff.id,email:'video-review@example.test',name:'Video review staff',role:'admin',access_role:'operations_manager',business_id:null,must_change_password:0};
  mark('agent setup');await updateSupportAgentSetting(staffUser,{userId:staff.id,enabled:true,maxOpenConversations:1,queueScope:'support'});
  for(const width of [1440,390]){
   mark(`owner editor ${width}`);await owner.page.setViewportSize({width,height:900});await owner.page.goto(`${base}/dashboard/products/${productId}`);await owner.page.getByRole('button',{name:'Photos and videos',exact:true}).click();
   await expect(owner.page.locator('.product-media-video input')).toBeEditable();
   await expect(owner.page.getByRole('button',{name:'Add video',exact:true})).toBeVisible();
   await owner.page.locator('.product-media-editor').scrollIntoViewIfNeeded();await owner.page.screenshot({path:`${dir}/product-${width}.png`,style:'nextjs-portal {visibility:hidden}'});
   await owner.page.goto(`${base}/dashboard/support?video=product&product=${productId}`);
   await expect(owner.page.getByLabel('Video link',{exact:true})).toBeVisible();await owner.page.getByLabel('Video link',{exact:true}).fill('https://example.com/our-product-video');
   assert.ok(await owner.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await owner.page.screenshot({path:`${dir}/request-${width}.png`,style:'nextjs-portal {visibility:hidden}'});
  }
  mark('owner submission');await owner.page.getByLabel('Video link',{exact:true}).fill('http://example.com/video');
  await owner.page.getByRole('button',{name:'Send video request',exact:true}).click();
  await expect(owner.page.locator('.error')).toHaveText('Add a valid HTTPS video link.');
  assert.equal(new URL(owner.page.url()).searchParams.get('product'),String(productId));
  await owner.page.getByLabel('Video link',{exact:true}).fill('https://example.com/our-product-video');
  await owner.page.getByRole('button',{name:'Send video request',exact:true}).click();await owner.page.waitForURL(/\/dashboard\/support\/\d+/);
  const id=Number(new URL(owner.page.url()).pathname.split('/').at(-1));
  await reassignSupportConversation(staffUser,id,staff.id);
  const joinForReview=async(page:Page,conversationId:number)=>{
   const assigned=(await getSupportConversation(staffUser,conversationId)).conversation;
   assert.equal(assigned.assignedUserId,staff.id,'Only the current assignee can join for a public review reply');
   assert.equal(assigned.agentJoined,false,'Opening the review never announces a staff Join');
   await expect(page.getByRole('button',{name:'Join chat',exact:true})).toBeVisible();
   await expect(page.getByRole('button',{name:'Approve video',exact:true})).toHaveCount(0);
   await page.getByRole('button',{name:'Join chat',exact:true}).click();
   await expect.poll(async()=>Boolean((await getSupportConversation(staffUser,conversationId)).conversation.agentJoined),{timeout:15000}).toBe(true);
   await page.reload();
   if((page.viewportSize()?.width??1440)>720) await expect(page.getByLabel('Reply to owner',{exact:true})).toBeVisible();
   else await expect(page.getByRole('link',{name:'Details',exact:true})).toBeVisible();
   const joined=(await getSupportConversation(staffUser,conversationId)).conversation;
   assert.equal(joined.assignedUserId,staff.id);assert.equal(joined.agentJoined,true,'The real Join action saves current-assignee acceptance');
  };
  const showReview=async()=>{if((staff.page.viewportSize()?.width??1440)<=720){const details=staff.page.getByRole('link',{name:'Details',exact:true});await expect(details).toBeVisible();await details.click();await expect(staff.page.getByRole('link',{name:'Back to conversation',exact:true})).toBeVisible();}await expect(staff.page.getByLabel('Reply to owner')).toBeVisible();};
  await staff.page.goto(`${base}/dashboard/support/${id}`);await joinForReview(staff.page,id);
  for(const width of [1440,390]){
   mark(`staff review ${width}`);await staff.page.setViewportSize({width,height:900});await staff.page.goto(`${base}/dashboard/support/${id}`);
   await showReview();
   await expect(staff.page.getByRole('button',{name:'Approve video',exact:true})).toBeEnabled();
   await expect(staff.page.locator('input[name=confirmed]')).toHaveCount(0);
   await staff.page.getByLabel('Video link',{exact:true}).fill(approvedUrl);
   await staff.page.getByLabel('Reply to owner').scrollIntoViewIfNeeded();assert.ok(await staff.page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await staff.page.screenshot({path:`${dir}/staff-${width}.png`,style:'nextjs-portal {visibility:hidden}'});
   await staff.page.getByRole('button',{name:'Decline',exact:true}).scrollIntoViewIfNeeded();
   await staff.page.screenshot({path:`${dir}/staff-actions-${width}.png`,style:'nextjs-portal {visibility:hidden}'});
  }
  mark('approval');await staff.page.getByLabel('Reply to owner').fill('Your product video is ready.');
  await staff.page.getByRole('button',{name:'Approve video',exact:true}).click();
  await expect(staff.page.getByLabel('Video link',{exact:true})).toHaveCount(0);
  await owner.page.reload();await expect(owner.page.getByText(/Your product video is ready\./)).toBeVisible();
  assert.equal((await pool.query('SELECT video_ref FROM products WHERE id=$1',[productId])).rows[0].video_ref,approvedRef);
  mark('public gallery');const visitor=await (await fixtureContext({viewport:{width:390,height:900}})).newPage();
  // Verify Suqpage selects the approved embed; do not depend on external playback.
  visitor.setDefaultNavigationTimeout(30000);visitor.setDefaultTimeout(15000);
  await visitor.route('https://www.youtube-nocookie.com/**',route=>route.fulfill({status:200,body:''}));
  const providerFixture=`<!doctype html><html><body style="background:#202428;color:white;display:grid;place-content:center;height:90vh;font-family:sans-serif"><p>TikTok player fixture</p><button id="provider-error">Simulate unavailable</button><script>window.parent.postMessage({'x-tiktok-player':true,type:'onPlayerReady'},'*');document.querySelector('button').onclick=()=>window.parent.postMessage({'x-tiktok-player':true,type:'onPlayerError',value:{errorCode:1001}},'*');</script></body></html>`;
  if(tikTok)await visitor.route('https://www.tiktok.com/player/v1/**',route=>route.fulfill({contentType:'text/html',body:providerFixture}));
  await visitor.goto(`${base}/@${handle}?product=${productId}`);
  const gallery=visitor.getByRole('region',{name:'Photos and videos',exact:true});
  await gallery.getByRole('button',{name:'Video 2',exact:true}).click();
  await gallery.getByRole('button',{name:'Play video 2',exact:true}).click();
  await expect(gallery.locator('iframe')).toHaveAttribute('src',tikTok?/www\.tiktok\.com\/player\/v1\/6718335390845095173/:/youtube-nocookie\.com\/embed\/aqz-KE-bpKQ/);
  await gallery.scrollIntoViewIfNeeded();await visitor.screenshot({path:`${dir}/approved-public-390.png`,style:'nextjs-portal {visibility:hidden}'});
  if(tikTok){
   mark('web provider failure/lifecycle');await gallery.locator('iframe').contentFrame().getByRole('button',{name:'Simulate unavailable'}).click();
   await expect(gallery.getByText('Video unavailable',{exact:true})).toBeVisible();await expect(gallery.locator('iframe')).toHaveCount(0);
   await visitor.screenshot({path:`${dir}/web-unavailable-390.png`,style:'nextjs-portal {visibility:hidden}'});
   await gallery.getByRole('button',{name:'Try again',exact:true}).click();await expect(gallery.locator('iframe')).toBeVisible();
   await gallery.getByRole('button',{name:'Photo 1',exact:true}).click();await expect(gallery.locator('iframe')).toHaveCount(0);
   for(const width of [1440,390,320]){
    await visitor.setViewportSize({width,height:900});await gallery.getByRole('button',{name:'Video 2',exact:true}).click();await gallery.getByRole('button',{name:'Play video 2',exact:true}).click();
    assert.ok(await visitor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await gallery.scrollIntoViewIfNeeded();await visitor.screenshot({path:`${dir}/web-inline-${width}.png`,style:'nextjs-portal {visibility:hidden}'});await gallery.getByRole('button',{name:'Photo 1',exact:true}).click();
   }
   mark('retained product editor');await owner.page.goto(`${base}/dashboard/products/${productId}`);await owner.page.getByRole('button',{name:'Photos and videos',exact:true}).click();await expect(owner.page.getByRole('textbox',{name:'Video link 2',exact:true})).toHaveValue('https://www.tiktok.com/player/v1/6718335390845095173');
   mark('Expo inline provider fixture');const context=await fixtureContext({viewport:{width:390,height:844}}),mobile=await context.newPage();mobile.setDefaultTimeout(30000);mobile.setDefaultNavigationTimeout(60000);
   await context.route('https://www.tiktok.com/player/v1/**',route=>route.fulfill({contentType:'text/html',body:providerFixture}));
   await mobile.goto(`http://localhost:8082/product?handle=${handle}&id=${productId}`);await expect(mobile.getByRole('button',{name:'Inquire about this item only',exact:true})).toBeVisible({timeout:30000});
   await expect(mobile.getByRole('tab',{name:'Inquiries',exact:true})).toHaveCount(0);await expect(mobile.getByRole('tablist')).toHaveCount(1);
   const thumb=mobile.getByRole('button',{name:'Video 2',exact:true});await thumb.click();await mobile.getByRole('button',{name:'Watch video',exact:true}).click();
   const frame=mobile.locator('iframe[title="TikTok video"]');await expect(frame).toBeVisible();await expect(mobile.getByText('Loading video…',{exact:true})).toHaveCount(0);
   assert.equal(context.pages().length,1);await mobile.screenshot({path:`${dir}/expo-inline-390.png`});
   await frame.contentFrame().locator('#player').contentFrame().getByRole('button',{name:'Simulate unavailable'}).click();await expect(mobile.getByText('Video unavailable',{exact:true})).toBeVisible();await expect(frame).toHaveCount(0);await mobile.screenshot({path:`${dir}/expo-unavailable-390.png`});
   await mobile.getByRole('button',{name:'Try again',exact:true}).click();await expect(frame).toBeVisible();await mobile.getByRole('button',{name:'Photo 1',exact:true}).click();await expect(frame).toHaveCount(0);
   assert.equal(context.pages().length,1);await context.close();
  }
  await owner.page.goto(`${base}/dashboard/support?video=product&product=${productId}`);
  await owner.page.getByLabel('Video link',{exact:true}).fill('https://example.com/another-video');
  await owner.page.getByRole('button',{name:'Send video request',exact:true}).click();await owner.page.waitForURL(/\/dashboard\/support\/\d+/);
  const declineId=Number(new URL(owner.page.url()).pathname.split('/').at(-1));
  await updateSupportAgentSetting(staffUser,{userId:staff.id,enabled:true,maxOpenConversations:2,queueScope:'support'});
  await reassignSupportConversation(staffUser,declineId,staff.id);
  mark('staff joins second video request');
  await staff.page.goto(`${base}/dashboard/support/${declineId}`);
  await joinForReview(staff.page,declineId);await showReview();
  mark('decline');await staff.page.getByLabel('Reply to owner').fill('Please share a downloadable copy of the video.');await staff.page.getByRole('button',{name:'Decline',exact:true}).click();
  await expect(staff.page.getByLabel('Reply to owner')).toHaveCount(0);
  const back=staff.page.getByRole('link',{name:'Back to conversation',exact:true});if(await back.isVisible()){await back.click();await expect(staff.page.locator('.support-thread')).toBeVisible();}
  await expect(staff.page.getByText('Please share a downloadable copy of the video.',{exact:true})).toBeVisible();
  await owner.page.reload();await expect(owner.page.getByText('Please share a downloadable copy of the video.',{exact:true})).toBeVisible();
  assert.equal((await pool.query('SELECT video_ref FROM products WHERE id=$1',[productId])).rows[0].video_ref,approvedRef);
  await owner.page.goto(`${base}/dashboard/page-editor?view=edit&task=video`);await expect(owner.page.locator('#shop-video')).toBeEditable();await expect(owner.page.getByRole('link',{name:'Request a video',exact:true})).toHaveCount(0);
  console.log('PASS owner video request submission, direct editable video controls and retained historical request routes, staff approval without channel setup, public approved embed, reply/decline, retained media and 390/1440 layouts. Local fixtures removed.');
 }catch(error){console.error('Video workflow failed at',phase,error instanceof Error?error.message:'Unknown failure');throw error;}finally{
  mark('cleanup');
  // The acceptance runner destroys its isolated Supabase project after this
  // process exits. Deleting the fixture row by row there can wait behind the
  // running server's database connections and is unnecessary for isolation.
  if (!disposable) {
   mark('cleanup local records');
   if(businessId){await pool.query('DELETE FROM audit_logs WHERE business_id=$1',[businessId]);await pool.query('DELETE FROM support_conversations WHERE business_id=$1',[businessId]);await pool.query('DELETE FROM businesses WHERE id=$1',[businessId]);}
   for(const id of ids){await pool.query('DELETE FROM audit_logs WHERE user_id=$1',[id]);await pool.query('DELETE FROM users WHERE id=$1',[id]);}
   mark('cleanup local identities');
   for(const id of providerIds)assert.ok(!(await auth.auth.admin.deleteUser(id)).error);
  }
  mark('cleanup browser');
  await browser.close();await pool.end();await closePostgresRuntimeForTests();
  fs.writeFileSync(`${dir}/synthetic-map-tiles.json`,JSON.stringify({fixtures:tileFixtures.map(tiles=>({fixtureId:tiles.fixtureId,fulfilled:tiles.servedCount(),uncontrolledRequests:tiles.externalCount()})),providerAvailabilityTested:false},null,2)+'\n',{mode:0o600});
  for(const tiles of tileFixtures)tiles.assertNoExternalRequests();
 }
}
main().catch(error=>{console.error(error);process.exitCode=1});
