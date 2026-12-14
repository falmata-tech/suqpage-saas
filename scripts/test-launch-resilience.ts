import assert from 'node:assert/strict';
import {handleMobileRequest} from '../lib/mobile/router';
import {runtimeUserById} from '../lib/catalog-runtime';
import type {NativeIdentityPort} from '../lib/mobile/http';
import {randomUUID} from 'node:crypto';
import {getDb,closeDbForTests} from './testing/postgres-fixture';
import {consumeSignupAdmission} from '../lib/signup-admission';
import {hashPrivateValue} from '../lib/security-core';
import {createPublicClientWorkspace,SignupError} from '../lib/signup';
import {findPlaceSuggestions} from '../lib/place-catalog';
import {recoverWebSignup} from '../lib/signup-recovery';
import {coalescePublicDiscovery} from '../lib/public-discovery-flight';
import type {MarketplaceDiscoveryView} from '../lib/discovery';

async function main() {
 const db=await getDb();
 try {
  const input={name:'Launch owner',phone:'+12025550100',businessName:'Launch workshop',businessCategory:'fashion-textiles',placeId:findPlaceSuggestions('Addis Ababa','ET')[0].id,consent:true};
  const created=await Promise.all(Array.from({length:25},async(_,i)=>{
   const email=`launch-${i}@example.invalid`;
   assert.equal((await consumeSignupAdmission(email,'shared-launch-network')).allowed,true);
   return createPublicClientWorkspace({...input,idempotencyKey:randomUUID()},{providerUserId:randomUUID(),email});
  }));
  assert.equal(new Set(created.map(c=>c.businessId)).size,25);
  const saved=await db.prepare(`SELECT (SELECT count(*) FROM businesses) businesses,(SELECT count(*) FROM users) users,(SELECT count(*) FROM auth_identity_links) identities,(SELECT count(*) FROM business_onboarding_profiles) profiles`).get();
  assert.deepEqual({...saved},{businesses:25,users:25,identities:25,profiles:25});
  const principal=await Promise.all(Array.from({length:10},()=>consumeSignupAdmission(' ABUSE@EXAMPLE.INVALID ','principal-network')));
  assert.equal(principal.filter(r=>r.allowed).length,3,'Concurrent attempts are bounded per normalized verified principal');
  const network=await db.prepare('SELECT count FROM rate_limits WHERE key=?').get('signup:ip:'+hashPrivateValue('principal-network'));
  assert.equal(network.count,3,'Blocked principals do not consume shared-network capacity');
  const ceiling=await Promise.all(Array.from({length:251},(_,i)=>consumeSignupAdmission(`ceiling-${i}@example.invalid`,'ceiling-network')));
  assert.equal(ceiling.filter(r=>r.allowed).length,250,'The shared-network abuse ceiling is still enforced atomically');
  const blocked=ceiling.find(r=>!r.allowed)!;assert.ok(blocked.retryAfterSeconds>0&&blocked.retryAfterSeconds<=3600);
  const identity={providerUserId:randomUUID(),email:'race@example.invalid'},key=randomUUID();
  const race=await Promise.allSettled(Array.from({length:5},()=>createPublicClientWorkspace({...input,handle:'launch-unique-race',idempotencyKey:key},identity)));
  assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
  for(const r of race)if(r.status==='rejected')assert.ok(r.reason instanceof SignupError&&r.reason.status===409);
  assert.equal((await db.prepare('SELECT count(*) n FROM businesses').get()).n,26,'Identity replay leaves exactly one complete additional workspace');
  // Native's pre-auth route must not reject the 51st legitimate owner before
  // reaching the shared web/native 250/hour verified-setup contract.
  const nativeIp='198.51.100.140';
  const identities=new Map(Array.from({length:101},(_,i)=>[
    'native_launch_owner_token_'+i.toString().padStart(3,'0'),{id:randomUUID(),email:`native-volume-${i}@example.invalid`},
  ]));
  const identityPort:NativeIdentityPort={verify:async token=>identities.get(token)||null,
    linked:async id=>Number((await db.prepare("SELECT user_id FROM auth_identity_links WHERE provider='supabase' AND provider_user_id=?").get(id))?.user_id)||null,
    user:runtimeUserById};
  async function native(path:string,body:unknown,token?:string,ip=nativeIp){
    return handleMobileRequest(new Request('https://africmade.com/api/mobile/v1/'+path,{method:'POST',
      headers:{'content-type':'application/json','x-forwarded-for':ip,...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(body)}),
      path.split('/'),{identity:identityPort,invalidate(){}});
  }
  const tokens=[...identities.keys()];
  for(let offset=0;offset<100;offset+=10)await Promise.all(tokens.slice(offset,offset+10).map(async(token,i)=>{
    const response=await native('signup',{...input,businessName:'Native volume workshop '+(offset+i),idempotencyKey:randomUUID()},token);
    assert.equal(response.status,200,'All 100 verified native owners can complete setup on one shared IP');
  }));
  assert.deepEqual({...await db.prepare(`SELECT (SELECT count(*) FROM businesses) businesses,
    (SELECT count(*) FROM users) users,(SELECT count(*) FROM auth_identity_links) identities,
    (SELECT count(*) FROM business_onboarding_profiles) profiles,(SELECT count(*) FROM products) products`).get()},
    {businesses:126,users:126,identities:126,profiles:126,products:378});
  const admitted=await db.prepare('SELECT count FROM rate_limits WHERE key=?').get('signup:ip:'+hashPrivateValue(nativeIp));
  assert.equal(admitted.count,100,'Native still consumes the existing shared-domain network budget');
  assert.equal((await native('signup',input)).status,401,'Unauthenticated setup remains denied');
  assert.equal((await native('signup',{...input,providerUserId:randomUUID()},tokens[100])).status,400,'Submitted authority remains forbidden');
  for(let i=0;i<50;i++)assert.equal((await native('missing',{})).status,404,'Setup does not exhaust the unrelated ordinary-write bucket');
  assert.equal((await native('missing',{})).status,429,'Ordinary writes retain 50/minute');
  for(let i=0;i<250;i++)assert.equal((await native('signup',input,undefined,'198.51.100.141')).status,401);
  assert.equal((await native('signup',input,undefined,'198.51.100.141')).status,429,'Unauthenticated setup retains a finite 250/minute pre-auth guard');
  for(let i=0;i<3;i++)assert.equal((await native('signup',{...input,businessName:'',idempotencyKey:randomUUID()},tokens[100],'198.51.100.142')).status,400);
  assert.equal((await native('signup',{...input,idempotencyKey:randomUUID()},tokens[100],'198.51.100.142')).status,429,'Repeated verified-email attempts remain 3/hour');
  assert.equal((await db.prepare('SELECT count(*) n FROM businesses').get()).n,126,'Denied and forged requests create no workspaces');
  for(const destination of ['/dashboard','/dashboard/page-editor?view=preview'])assert.equal(await recoverWebSignup(async(_url,options)=>{assert.equal(options?.cache,'no-store');assert.equal(options?.method,undefined);return Response.json({destination});}),destination);
  for(const response of [Response.json({setupRequired:true}),Response.json({destination:'https://attacker.invalid'}),Response.json({destination:'/dashboard'},{status:401}),new Response('broken')])assert.equal(await recoverWebSignup(async()=>response),null);
  assert.equal(await recoverWebSignup(async()=>{throw Error('offline');}),null,'An unavailable status read never fabricates success');
  const view={query:'fixture'} as MarketplaceDiscoveryView;
  let release!:()=>void,calls=0;const waiting=new Promise<void>(resolve=>{release=resolve;});
  const load=async()=>{calls++;await waiting;return view;};
  const joined=Array.from({length:100},()=>coalescePublicDiscovery('same-public-search',load));
  await Promise.resolve();assert.equal(calls,1);release();await Promise.all(joined);
  await coalescePublicDiscovery('same-public-search',async()=>{calls++;return view;});assert.equal(calls,2,'Settled data is not retained');
  await assert.rejects(coalescePublicDiscovery('rejected-search',async()=>{throw Error('query failed');}));
  assert.equal(await coalescePublicDiscovery('rejected-search',async()=>view),view,'Failures cannot poison later attempts');
  let distinct=0,finish!:()=>void;const hold=new Promise<void>(resolve=>{finish=resolve;});
  const jobs=Array.from({length:65},(_,i)=>coalescePublicDiscovery('bounded-'+i,async()=>{distinct++;await hold;return view;}));
  const overflow=coalescePublicDiscovery('bounded-64',async()=>{distinct++;return view;});await Promise.resolve();assert.equal(distinct,66,'The 65th distinct key is not retained beyond the finite in-flight map');finish();await Promise.all([...jobs,overflow]);
  console.log('PASS BE-070: 25 shared-network domain workspaces plus 100 native setups, unchanged principal/domain/ordinary-write limits, bounded unauthenticated setup, atomic principal/network ceilings, identity race, safe recovery and bounded public coalescing.');
 }finally{await closeDbForTests();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
