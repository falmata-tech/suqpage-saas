import assert from 'node:assert/strict';
import {getDb,closeDbForTests} from './testing/postgres-fixture';
import {countPublicSeoEntries,listPublicDirectoryBusinesses,listPublicSeoEntries,publicSeoBusinessEligible} from '../lib/public-seo-runtime';

async function main() {
 const db=await getDb();
 try {
  const businessId=(await db.prepare("INSERT INTO businesses(handle,name,design_key,status,is_demo) VALUES('seo-producer','Producer','composition','draft',0)").run()).insertedId;
  await db.prepare("INSERT INTO business_discovery_profiles(business_id,city,zone,region,latitude,longitude,approved_at,is_excluded,updated_at) VALUES(?,'Addis Ababa','','Addis Ababa',9,38,0,0,1)").run(businessId);
  const productId=(await db.prepare("INSERT INTO products(business_id,name,slug,is_published,offering_kind) VALUES(?,'Cotton fabric','cotton-fabric',0,'standard_product')").run(businessId)).insertedId;
  await db.prepare("INSERT INTO products(business_id,name,slug,is_published,offering_kind) VALUES(?,'Private draft','private-draft',0,'standard_product'),(?,'Service','service',1,'service')").run(businessId,businessId);
  async function visible(expected:boolean) {
   assert.equal(await publicSeoBusinessEligible(businessId),expected);
   assert.equal(await countPublicSeoEntries(),expected?2:0);
   assert.deepEqual((await listPublicDirectoryBusinesses(0)).map(row=>row.id),expected?[businessId]:[]);
   const entries=await listPublicSeoEntries(100,0);
   assert.deepEqual(entries.map(row=>[row.handle,Number(row.product_id)||null]),expected?[['seo-producer',null],['seo-producer',productId]]:[]);
  }
  await visible(false);
  await db.prepare("UPDATE businesses SET status='active' WHERE id=?").run(businessId);
  await visible(false);
  await db.prepare('UPDATE products SET is_published=1 WHERE id=?').run(productId);
  await visible(false);
  await db.prepare('UPDATE business_discovery_profiles SET approved_at=1 WHERE business_id=?').run(businessId);
  await visible(true);
  for(const change of ["UPDATE businesses SET is_demo=1", "UPDATE businesses SET status='suspended'", 'UPDATE business_discovery_profiles SET is_excluded=1']) {
   await db.exec(change);await visible(false);
   await db.exec("UPDATE businesses SET is_demo=0,status='active'; UPDATE business_discovery_profiles SET is_excluded=0");await visible(true);
  }
  await db.prepare('UPDATE products SET is_published=0 WHERE id=?').run(productId);
  await visible(false);
  console.log('PASS SEO PostgreSQL: publication and approval enable directory/sitemap; demos, suspension, exclusion, drafts and services stay out.');
 } finally {await closeDbForTests();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
