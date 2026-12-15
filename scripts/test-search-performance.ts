import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createPublicClientWorkspace} from '../lib/signup';
import {consumeSignupAdmission} from '../lib/signup-admission';
import {findPlaceSuggestions} from '../lib/place-catalog';
import { performance } from 'node:perf_hooks';
import { getDb, closeDbForTests } from './testing/postgres-fixture';
import { SPELLING_SEARCH_SQL, spellingTerms, findSpellingMatches } from '../lib/spelling-search';
import { getMarketplaceDiscoveryView } from '../lib/discovery';
import {getCachedIndependentMarketplace} from '../lib/public-discovery-cache';
import {MARKET_PRODUCT_BATCH_SIZE,MARKET_MAP_LIMIT} from '../lib/market-search';
import {postgresRuntimeServices} from '../lib/postgres-runtime-services';

async function main() {
  const db=await getDb();
  try {
    await db.exec(`INSERT INTO businesses(handle,name,design_key,status)
      SELECT 'perf-'||n,'Repair equipment producer '||n,'composition','active' FROM generate_series(1,500) n;
      INSERT INTO business_discovery_profiles(business_id,city,zone,region,country_code,latitude,longitude,approved_at,updated_at)
      SELECT id,'Addis Ababa','Addis Ababa','Addis Ababa','ET',9,38,1,1 FROM businesses;
      INSERT INTO owner_location_proposals(business_id,version,category_key,city,region,location_mode,latitude,longitude,reviewed_version,updated_at)
      SELECT id,1,'electronics','Addis Ababa','Addis Ababa','storefront',9,38,1,1 FROM businesses;
      INSERT INTO business_industries(business_id,industry_key) SELECT id,'electronics' FROM businesses;
      INSERT INTO products(business_id,name,slug,description,offering_kind,is_published)
      SELECT b.id,'Repair equipment '||n,'equipment-'||n,'Equipment for repair and maintenance. ጥገና',CASE WHEN n%2=0 THEN 'made_to_order' ELSE 'standard_product' END,CASE WHEN n=20 THEN 0 ELSE 1 END
      FROM businesses b CROSS JOIN generate_series(1,20) n;
      ANALYZE businesses; ANALYZE products; ANALYZE business_discovery_profiles; ANALYZE business_industries; ANALYZE owner_location_proposals;`);
    const timings:number[]=[];
    for(const q of ['repair Addis','Addis repair','ጥገና Addis']){
      const start=performance.now();const view=await getMarketplaceDiscoveryView({q,industry:'electronics',type:'products'});
      timings.push(Math.round(performance.now()-start));
      assert.equal(view.resultCounts.products,9500);assert.equal(view.resultCounts.businesses,500);
      assert.equal(view.searchProducts.length,5);assert.equal(view.showrooms.length,500);
    }
    const typoTimings:number[]=[];
    for (const q of ['repiar Addis','ጥገነ Addis','zzzzzzz Addis']) {
      const start=performance.now();const view=await getMarketplaceDiscoveryView({q,industry:'electronics',type:'products'});
      typoTimings.push(Math.round(performance.now()-start));
      assert.ok(view.searchProducts.length<=5);assert.ok(view.resultPage.totalItems<=100);
      assert.equal(view.searchProducts.length,q.startsWith('zzz')?0:5,q);
    }
    const plan=await db.runner.query('EXPLAIN (FORMAT JSON) '+SPELLING_SEARCH_SQL,['electronics','[]','', '[]',JSON.stringify(spellingTerms('repiar Addis'))]);
    assert.match(JSON.stringify(plan.rows),/products_spelling_gist/,'Candidate retrieval uses the expression index');
    let modernSql='',modernValues:Array<string|number>=[];
    await findSpellingMatches({query:'repiar',industry:'electronics',city:'',region:'',scale:'',exactBusinessIds:[],
      discovery:{scope:'products',countries:[],cities:[],madeToOrder:false}},
      {all:async<T extends Record<string,unknown>>(sql:string,values:Array<string|number>=[])=>{modernSql=sql;modernValues=values;return (await db.runner.query<T>(sql,values)).rows;}});
    const modernPlan=await db.runner.query('EXPLAIN (FORMAT JSON) '+modernSql,modernValues);
    assert.match(JSON.stringify(modernPlan.rows),/products_spelling_gist/,'Modern primary-category-filtered spelling retains its indexed candidate probe at launch scale');
    assert.ok(Math.max(...timings,...typoTimings)<2500,`Search stays within the local 2.5 second fixture budget: ${JSON.stringify({queryMilliseconds:timings,typoMilliseconds:typoTimings})}`);
    // Exercise today's independent public adapters, not only legacy discovery.
    // One hundred visitors issuing six popular searches must not repeat the
    // expensive identical SQL work or exhaust the ordinary four connections.
    const arrivals=performance.now();
    const popular=await Promise.all(Array.from({length:100},async(_,i)=>{
      const start=performance.now(),madeToOrder=i%3===0;
      const view=await getCachedIndependentMarketplace({scope:'products',q:i%2?'equipment':'repair',industry:'electronics',madeToOrder});
      assert.equal(view.resultCounts.products,madeToOrder?4500:9500);
      assert.equal(view.searchProducts.length,MARKET_PRODUCT_BATCH_SIZE);
      assert.ok(view.searchProducts.every(p=>p.businessHandle.startsWith('perf-')));
      return Math.round(performance.now()-start);
    }));
    popular.sort((a,b)=>a-b);assert.equal(postgresRuntimeServices().pool.options.max,4,'Do not hide slow queries by enlarging the pool');
    assert.ok(performance.now()-arrivals<15000,'Popular local launch burst completes within the 15-second client request budget');
    const distinct:number[]=[];
    // Twenty different criteria, five active at a time, do not qualify an
    // untested 100-distinct-search burst. Keep that distinction in the receipt.
    for(let offset=0;offset<20;offset+=5)await Promise.all(Array.from({length:5},async(_,n)=>{
      const start=performance.now();const view=await getCachedIndependentMarketplace({scope:'products',q:'equipment',industry:'electronics',page:offset+n+1});
      assert.equal(view.resultCounts.products,9500);assert.equal(view.searchProducts.length,MARKET_PRODUCT_BATCH_SIZE);distinct.push(Math.round(performance.now()-start));
    }));
    const variedQueries=['equipment','repair','repair equipment','ጥገና','maintenance','producer','Addis','equipment Addis','repair maintenance','maintenance ጥገና'];
    // Independent expected order, including the page5/6 read-window boundary.
    const ordered=await db.prepare(`SELECT product.id FROM products product JOIN businesses b ON b.id=product.business_id
      WHERE product.is_published=1 ORDER BY lower(product.name),lower(b.name),product.id LIMIT 120`).all();
    const variedStart=performance.now();
    const varied=await Promise.allSettled(Array.from({length:100},async(_,i)=>{
      const start=performance.now();
      const view=await getCachedIndependentMarketplace({scope:'products',q:variedQueries[i%variedQueries.length],industry:'electronics',page:Math.floor(i/variedQueries.length)+1});
      assert.equal(view.resultCounts.products,9500);
      assert.equal(view.searchProducts.length,MARKET_PRODUCT_BATCH_SIZE);
      assert.ok(view.searchProducts.every(p=>p.businessHandle.startsWith('perf-')));
      const page=Math.floor(i/variedQueries.length);
      assert.deepEqual(view.searchProducts.map(p=>p.id),ordered.slice(page*12,(page+1)*12).map(p=>p.id),'Each public page retains its independently ordered records');
      return Math.round(performance.now()-start);
    }));
    const variedFailures=varied.filter(r=>r.status==='rejected');
    assert.equal(variedFailures.length,0,'All 100 distinct public criteria must complete with the ordinary four connections');
    const variedMilliseconds=varied.map(r=>r.status==='fulfilled'?r.value:Infinity).sort((a,b)=>a-b);
    assert.ok(performance.now()-variedStart<15000,'Varied local launch burst completes within the existing 15-second client budget');
    await db.exec("UPDATE businesses SET is_demo=1 WHERE handle IN (SELECT 'perf-'||n FROM generate_series(1,100) n)");
    const mixedStart=performance.now();
    const mixedVisitors=Promise.all(Array.from({length:100},async(_,i)=>{
      const hideExamples=i%2===0,page=Math.floor(i/2)%10+1;
      const view=await getCachedIndependentMarketplace({scope:'products',q:'equipment',industry:'electronics',page,hideExamples});
      assert.equal(view.resultCounts.products,hideExamples?7600:9500,'Counts honor the filter while new private workspaces stay out of discovery');
      assert.equal(view.searchProducts.length,12);
      if(hideExamples)assert.ok(view.searchProducts.every(product=>!product.isDemo));
    }));
    const mixedOwners=Promise.all(Array.from({length:100},async(_,i)=>{
      const email=`capacity-owner-${i}@example.invalid`;
      assert.ok((await consumeSignupAdmission(email,'shared-capacity-network')).allowed);
      return createPublicClientWorkspace({name:'Capacity owner',businessName:'New capacity workshop '+i,businessCategory:'electronics',
        phone:'+12025550100',placeId:findPlaceSuggestions('Addis Ababa','ET')[0].id,consent:true,idempotencyKey:randomUUID()},
        {providerUserId:randomUUID(),email});
    }));
    const [,owners]=await Promise.all([mixedVisitors,mixedOwners]);
    assert.equal(new Set(owners.map(o=>o.businessId)).size,100);
    const stored=await db.prepare(`SELECT (SELECT count(*) FROM businesses WHERE status='draft') businesses,
      (SELECT count(*) FROM users) users,(SELECT count(*) FROM auth_identity_links) identities,
      (SELECT count(*) FROM products p JOIN businesses b ON b.id=p.business_id WHERE b.status='draft') products`).get();
    assert.deepEqual({...stored},{businesses:100,users:100,identities:100,products:300},'All 100 verified setups commit complete private workspaces');
    const mixedMilliseconds=Math.round(performance.now()-mixedStart);
    assert.ok(mixedMilliseconds<15000,'Mixed 100 visitors plus 100 verified setup transactions fit the existing client budget');
    // Put normal matches in producer metadata so they do not consume all 32
    // product-name spelling seeds before the deliberately approximate items.
    for(const [handle,name,count]of[['page-normal','Lotion workshop',62],['page-fuzzy','Boundary workshop',4]] as const){
      const id=(await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES(?,?,'composition','active')").run(handle,name)).insertedId;
      await db.prepare("INSERT INTO business_discovery_profiles(business_id,city,zone,region,country_code,latitude,longitude,approved_at,updated_at) VALUES(?,'Addis Ababa','Addis Ababa','Addis Ababa','ET',9,38,1,1)").run(id);
      await db.prepare("INSERT INTO business_industries(business_id,industry_key) VALUES(?,'electronics')").run(id);
      await db.prepare(`INSERT INTO products(business_id,name,slug,description,is_published)
        SELECT ?,?||n,'boundary-'||n,'Workshop supplies',1 FROM generate_series(1,?)n`).run(id,handle==='page-normal'?'Workshop offering ':'Lotiom ',count);
    }
    for(const page of[5,6,999]){
      const options={scope:'products' as const,q:'lotion',industry:'electronics',page};
      const [ordinary,shared]=await Promise.all([getMarketplaceDiscoveryView(options),getCachedIndependentMarketplace(options)]);
      assert.equal(ordinary.resultCounts.products,66,'Fixture spans normal results and four spelling suggestions');
      assert.deepEqual(shared,ordinary,'Public 60-row reads preserve the last normal/fuzzy page and oversized-page clamping');
    }
    const map=await getMarketplaceDiscoveryView({scope:'businesses',q:'producer',industry:'electronics',country:'ET'});
    assert.equal(map.resultCounts.businesses,500);assert.equal(map.showrooms.length,MARKET_MAP_LIMIT);
    console.log(JSON.stringify({passed:true,businesses:500,products:10000,legacyQueryMilliseconds:timings,typoMilliseconds:typoTimings,popularConcurrent:100,popularP95:popular[95],popularMax:popular.at(-1),distinctSearches:20,distinctConcurrency:5,distinctMax:Math.max(...distinct),variedConcurrent:100,variedP95:variedMilliseconds[95],variedMax:variedMilliseconds.at(-1),mixedVisitors:100,mixedOwners:100,mixedMilliseconds,poolMax:4}));
  } finally {await closeDbForTests();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
