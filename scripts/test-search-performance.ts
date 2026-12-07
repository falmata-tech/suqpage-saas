import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { getDb, closeDbForTests } from './testing/postgres-fixture';
import { SPELLING_SEARCH_SQL, spellingTerms } from '../lib/spelling-search';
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
    const map=await getMarketplaceDiscoveryView({scope:'businesses',q:'producer',industry:'electronics',country:'ET'});
    assert.equal(map.resultCounts.businesses,500);assert.equal(map.showrooms.length,MARKET_MAP_LIMIT);
    console.log(JSON.stringify({passed:true,businesses:500,products:10000,legacyQueryMilliseconds:timings,typoMilliseconds:typoTimings,popularConcurrent:100,popularP95:popular[95],popularMax:popular.at(-1),distinctSearches:20,distinctConcurrency:5,distinctMax:Math.max(...distinct),poolMax:4}));
  } finally {await closeDbForTests();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
