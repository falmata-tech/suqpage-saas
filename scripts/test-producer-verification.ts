import assert from 'node:assert/strict';
import {
  browseProducerVerifications, producerCasesRequiringDecision, readOwnerProducerVerification,
  reviewProducerVerification, submitProducerVerification, withProducerMapStatus,
} from '../lib/producer-verification-postgres';
import { ProducerVerificationError, producerMapLabel, producerSubmission } from '../lib/producer-verification';
import { readPublicShopRevision } from '../lib/public-shop-revision';
import { runtimePublicShowroom } from '../lib/public-showroom-runtime';
import { getDb, seedFixture, closeDbForTests } from './testing/postgres-fixture';
import { GET as mobileRoute } from '../app/api/mobile/v1/[...path]/route';
import type { SessionUser } from '../lib/types';

const request = {version:0,description:'We weave, finish, and package cotton goods at our own workshop.',
  evidenceUrl:'https://example.com/synthetic-workshop',additionalUrl:'https://www.youtube.com/watch?v=synthetic'};
const isStatus = (status: number) => (error: unknown) => error instanceof ProducerVerificationError && error.status === status;

async function main() {
  for (const url of ['javascript:alert(1)','http://example.com','https://127.0.0.1/','https://user:password@example.com','https://local.invalid/','https://example.com/?token=private']) {
    assert.throws(()=>producerSubmission({...request,evidenceUrl:url}),isStatus(400));
  }
  const db = await getDb();
  try {
    await seedFixture();
    const shops = await db.prepare("SELECT id,name,handle FROM businesses WHERE status='active' ORDER BY id LIMIT 3").all();
    assert.equal(shops.length,3);
    const [producer,other,demo] = shops;
    await db.prepare('UPDATE businesses SET is_demo=0 WHERE id IN (?,?)').run(producer.id,other.id);
    await db.prepare(`UPDATE owner_page_publications SET content_json=(content_json::jsonb - 'showEstimatedVisits')::text
      WHERE business_id IN (?,?)`).run(producer.id,other.id);

    async function actor(name: string, access_role: SessionUser['access_role'], business_id: number | null = null,
      staff_queue_scope: SessionUser['staff_queue_scope'] = null): Promise<SessionUser> {
      const email = name+'@example.test', role = access_role==='client' ? 'owner' : 'admin';
      const {insertedId:id} = await db.prepare('INSERT INTO users(email,password_hash,name,role,business_id,must_change_password) VALUES(?,?,?,?,?,0)')
        .run(email,'synthetic',name,role,business_id);
      await db.prepare('INSERT INTO user_access_profiles(user_id,access_role) VALUES(?,?)').run(id,access_role);
      if (access_role==='team_member') await db.prepare(`
        INSERT INTO support_agent_settings(user_id,enabled,queue_scope,max_open_conversations,updated_at)
        VALUES(?,1,?,8,0)`).run(id,staff_queue_scope);
      return {id,email,name,role,business_id,access_role,staff_queue_scope,must_change_password:0};
    }
    const owner = await actor('producer-owner','client',producer.id);
    const neighbor = await actor('neighbor-owner','client',other.id);
    const demoOwner = await actor('demo-owner','client',demo.id);
    const admin = await actor('producer-admin','platform_admin');
    const staffA = await actor('producer-reviewer-a','team_member',null,'support');
    const staffB = await actor('producer-reviewer-b','team_member',null,'all');
    const transport = await actor('transport-reviewer','team_member',null,'transport');

    assert.equal((await readOwnerProducerVerification(demoOwner)).available,false);
    await assert.rejects(submitProducerVerification(demoOwner,request),isStatus(403));
    await assert.rejects(readOwnerProducerVerification({...neighbor,business_id:producer.id}),isStatus(403));
    await assert.rejects(browseProducerVerifications(transport,{}),isStatus(403));
    const [first,retry] = await Promise.all([submitProducerVerification(owner,request),submitProducerVerification(owner,request)]);
    assert.equal(first.version,1);
    assert.deepEqual(first,retry);
    assert.equal((await readOwnerProducerVerification(neighbor)).status,'not_started');
    assert.equal((await browseProducerVerifications(staffA,{businessId:producer.id})).selected?.evidence,null);
    assert.equal((await browseProducerVerifications(admin,{businessId:producer.id})).selected?.evidence?.evidenceUrl,request.evidenceUrl);

    const act = (staff: SessionUser, version: number, action: string, note = '', assignedUserId?: number) =>
      reviewProducerVerification(staff,{businessId:producer.id,version,action,note,assignedUserId});
    await assert.rejects(act(admin,1,'assign','',transport.id),isStatus(400));
    const race = await Promise.allSettled([act(staffA,1,'claim'),act(staffB,1,'claim')]);
    assert.equal(race.filter(result=>result.status==='fulfilled').length,1);
    const winner = race[0].status==='fulfilled' ? staffA : staffB, replacement = winner===staffA ? staffB : staffA;
    assert.equal((await browseProducerVerifications(winner,{businessId:producer.id})).selected?.ownsReview,true);
    await assert.rejects(act(winner,2,'approve','Reviewed the evidence.'),isStatus(403));
    await db.prepare('UPDATE user_access_profiles SET staff_disabled_at=? WHERE user_id=?').run(Date.now(),winner.id);
    await assert.rejects(act(winner,2,'recommend'),isStatus(403));
    await act(replacement,2,'claim');
    await act(replacement,3,'request_changes','Please show the production workshop.');
    assert.equal((await readOwnerProducerVerification(owner)).ownerNote,'Please show the production workshop.');

    const updated = await submitProducerVerification(owner,{...request,version:4,evidenceUrl:'https://example.com/second-workshop-evidence'});
    assert.equal(updated.version,5);
    await act(admin,5,'assign','',replacement.id);
    await act(replacement,6,'recommend');
    assert.equal((await producerCasesRequiringDecision(admin))[0]?.target_id,producer.id);
    const pendingRevision = await readPublicShopRevision(producer.handle);
    const pendingShowroom = await runtimePublicShowroom(producer.handle);
    assert.equal(pendingShowroom?.showroomFacts.producerStatus,'pending');
    assert.equal(pendingShowroom?.showroomFacts.estimatedVisits30Days,undefined);
    await assert.rejects(act(admin,6,'approve','Stale approval.'),isStatus(409));
    await act(admin,7,'approve','Reviewed public workshop evidence.');
    const showroom = await runtimePublicShowroom(producer.handle);
    assert.equal(showroom?.showroomFacts.producerStatus,'pending','Historical production approval cannot verify the three independent checks.');
    assert.equal(showroom?.revision,await readPublicShopRevision(producer.handle));
    assert.equal(showroom?.revision,pendingRevision);

    const map = await withProducerMapStatus({showrooms:[producer,other,{...demo,isDemo:true}]});
    assert.deepEqual(map.showrooms.map(shop=>shop.producerVerified),[false,false,false]);
    const sample = await db.prepare("SELECT id,handle FROM businesses WHERE handle IN ('selam-weave','blue-nile-apiary') AND is_demo=1 ORDER BY id LIMIT 1").get();
    assert.ok(sample);
    const sampleShowroom = await runtimePublicShowroom(sample.handle);
    assert.equal(sampleShowroom?.showroomFacts.producerStatus,'example_verified');
    assert.equal(sampleShowroom?.showroomFacts.estimatedVisits30Days,0);
    const demoMap = await withProducerMapStatus({showrooms:[{...sample,isDemo:true}]});
    assert.equal(demoMap.showrooms[0].producerVerified,false);
    assert.equal(demoMap.showrooms[0].exampleVerification,true);
    assert.equal(producerMapLabel(demoMap.showrooms[0]),'Example verification');
    assert.equal(producerMapLabel({...demoMap.showrooms[0],isDemo:false}),'Verification in progress');
    assert.doesNotMatch(JSON.stringify(map),/evidence|actor|ownerNote/);
    const marketUrl = new URL('http://127.0.0.1/api/mobile/v1/market?scope=businesses');
    marketUrl.searchParams.set('q',producer.handle.split('-')[0]);
    const native = await mobileRoute(new Request(marketUrl),{params:Promise.resolve({path:['market']})});
    assert.equal(native.status,200);
    const market = await native.json();
    assert.equal(market.showrooms.find((shop:{id:number})=>shop.id===producer.id)?.producerVerified,false);
    assert.doesNotMatch(JSON.stringify(market),/second-workshop-evidence/);

    await db.prepare('UPDATE businesses SET name=? WHERE id=?').run('New Producer Business Name',producer.id);
    assert.equal((await readOwnerProducerVerification(owner)).status,'name_changed');
    assert.equal((await withProducerMapStatus({showrooms:[producer]})).showrooms[0]?.producerVerified,false);
    assert.equal(await readPublicShopRevision(producer.handle),showroom?.revision);
    await act(admin,8,'revoke','Business identity was updated.');

    const history = await db.prepare(`SELECT action,submission->>'evidenceUrl' evidence
      FROM producer_verification_events WHERE business_id=? ORDER BY version`).all(producer.id);
    assert.deepEqual(history.map(event=>event.action),['submit','claim','claim','request_changes','submit','assign','recommend','approve','revoke']);
    assert.equal(history[0].evidence,request.evidenceUrl);
    for (const {rolname} of await db.prepare("SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated','service_role')").all()) {
      for (const table of ['producer_verifications','producer_verification_events']) {
        const denied = await db.prepare("SELECT NOT has_table_privilege(?, current_schema()||'.'||?, 'SELECT') value").get(rolname,table);
        assert.equal(denied.value,true);
      }
    }
    console.log('Producer verification passed tenant, queue, idempotency, review, history, map and mobile API checks.');
  } finally { await closeDbForTests(); }
}

main().catch(error=>{ console.error(error); process.exitCode=1; });
