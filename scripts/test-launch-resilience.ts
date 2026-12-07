import assert from 'node:assert/strict';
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
  console.log('PASS BE-070: 25 shared-network workspaces, atomic principal/network ceilings, identity race, safe recovery and bounded public coalescing.');
 }finally{await closeDbForTests();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
