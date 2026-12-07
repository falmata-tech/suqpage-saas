import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import { handleShowroomNetworkVisit } from '../lib/showroom-network-http';
import { estimatedShowroomVisits, pruneShowroomNetworkVisits, recordShowroomNetworkVisit } from '../lib/showroom-network-visits';
import { closeDbForTests, getDb } from './testing/postgres-fixture';

async function main() {
  const db = await getDb();
  const schema=String((await db.prepare('SELECT current_schema() name').get()).name);
  assert.match(schema,/^suqpage_test_[a-f0-9]{32}$/);
  const role='visit_test_'+randomUUID().replaceAll('-','');
  let createdRole=false;
  try {
    const first = await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('network-showroom','Network visits','composition','active')").run();
    const second = await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('other-showroom','Second showroom','composition','active')").run();
    const now = Date.parse('2026-12-02T15:00:00Z');
    const yesterday = now - 86_400_000;
    const old = now - 37 * 86_400_000;
    const ip = '203.0.113.11';
    await Promise.all([
      recordShowroomNetworkVisit('network-showroom', ip, now),
      recordShowroomNetworkVisit('network-showroom', ip, now),
      recordShowroomNetworkVisit('network-showroom', `::ffff:${ip}`, now),
      recordShowroomNetworkVisit('network-showroom', '203.0.113.12', now),
    ]);
    await recordShowroomNetworkVisit('network-showroom', '2001:0db8:0:0:0:0:0:1', now);
    await recordShowroomNetworkVisit('network-showroom', '2001:db8::1', now);
    await recordShowroomNetworkVisit('network-showroom', ip, yesterday);
    await recordShowroomNetworkVisit('network-showroom', ip, old);
    await recordShowroomNetworkVisit('other-showroom', ip, now);
    await recordShowroomNetworkVisit('missing-showroom', ip, now);
    assert.equal(await estimatedShowroomVisits(first.insertedId, now), 4);
    assert.equal(await estimatedShowroomVisits(second.insertedId, now), 1);
    const networks = await db.prepare('SELECT network_hash FROM showroom_network_visits ORDER BY network_hash').all();
    assert.equal(networks.length, 6);
    assert.equal(new Set(networks.map(row => row.network_hash)).size, 6, 'Hashes are separate by tenant and day.');
    for (const row of networks) assert.match(row.network_hash, /^[a-f0-9]{64}$/);
    await db.runner.query(`CREATE ROLE "${role}" NOLOGIN`);createdRole=true;
    await db.runner.query(`GRANT "${role}" TO CURRENT_USER`);
    await db.runner.query(`GRANT USAGE ON SCHEMA "${schema}" TO "${role}"`);
    await db.runner.query(`GRANT SELECT,INSERT,DELETE ON showroom_network_visits TO "${role}"`);
    await db.runner.query(`CREATE POLICY "${role}" ON showroom_network_visits TO "${role}" USING (true) WITH CHECK (true)`);
    assert.equal((await db.prepare("SELECT has_table_privilege(?,current_schema()||'.showroom_network_visits','UPDATE') allowed").get(role)).allowed,false);
    await assert.rejects(()=>db.runner.transaction(async()=>{await db.runner.query(`SET LOCAL ROLE "${role}"`);await db.runner.query('SELECT visit_day FROM showroom_network_visits FOR UPDATE SKIP LOCKED');}),error=>error instanceof Error&&'code'in error&&error.code==='42501'&&/permission denied for table showroom_network_visits/.test(error.message),'The former row-lock selection really fails at the runtime table boundary');
    await db.prepare(`INSERT INTO showroom_network_visits(business_id,visit_day,network_hash)
      SELECT ?,?::date,md5('expired-'||n)||md5('tail-'||n) FROM generate_series(1,550) n`).run(first.insertedId,new Date(old).toISOString().slice(0,10));
    const pruneAsRuntime=()=>db.runner.transaction(async()=>{await db.runner.query(`SET LOCAL ROLE "${role}"`);await pruneShowroomNetworkVisits(now);});
    await pruneAsRuntime();
    assert.equal(Number((await db.prepare('SELECT COUNT(*) AS total FROM showroom_network_visits').get()).total),56,'One runtime cleanup is bounded to 500 expired rows');
    await pruneAsRuntime();await pruneAsRuntime();
    assert.equal(Number((await db.prepare('SELECT COUNT(*) AS total FROM showroom_network_visits').get()).total), 5);
    await assert.rejects(()=>db.runner.transaction(async()=>{await db.runner.query(`SET LOCAL ROLE "${role}"`);await db.runner.query('UPDATE showroom_network_visits SET visit_day=visit_day');}),error=>error instanceof Error&&'code'in error&&error.code==='42501','Cleanup never broadens UPDATE privilege');
    await db.prepare("UPDATE businesses SET status='suspended' WHERE id=?").run(first.insertedId);
    await recordShowroomNetworkVisit('network-showroom', '203.0.113.14', now);
    assert.equal(await estimatedShowroomVisits(first.insertedId, now), 4);

    const url = 'https://africmade.com/api/analytics/network-visit';
    const forged = await handleShowroomNetworkVisit(new Request(url, {
      method: 'POST', headers: { 'x-forwarded-for': ip }, body: 'handle=other-showroom',
    }));
    assert.equal(forged.status, 204);
    assert.equal(Number((await db.prepare('SELECT COUNT(*) AS total FROM showroom_network_visits').get()).total), 5);
    assert.equal((await handleShowroomNetworkVisit(new Request(url, {
      method: 'POST', headers: { Origin: 'https://example.test' }, body: 'handle=other-showroom',
    }), ip)).status, 403);
    assert.equal((await handleShowroomNetworkVisit(new Request(url, { method: 'POST', body: 'x'.repeat(257) }), ip)).status, 413);
    for (const forwarded of ['203.0.113.31','203.0.113.32']) {
      const counted = await handleShowroomNetworkVisit(new Request(url, {
        method: 'POST', headers: { Origin: 'https://africmade.com', 'x-forwarded-for': forwarded }, body: 'handle=other-showroom',
      }), '203.0.113.33');
      assert.equal(counted.status, 204);
    }
    assert.equal(Number((await db.prepare('SELECT COUNT(*) AS total FROM showroom_network_visits').get()).total), 6);
    for (const {rolname} of await db.prepare("SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated','service_role')").all()) {
      assert.equal((await db.prepare("SELECT NOT has_table_privilege(?, current_schema()||'.showroom_network_visits', 'SELECT,INSERT,DELETE') value").get(rolname)).value, true);
    }
    console.log('BE-069 showroom visits passed daily deduplication, tenant separation, retention and provider boundaries.');
  } finally {
    if(createdRole){await db.runner.query(`DROP POLICY IF EXISTS "${role}" ON showroom_network_visits`);await db.runner.query(`REVOKE ALL ON showroom_network_visits FROM "${role}"`);await db.runner.query(`REVOKE ALL ON SCHEMA "${schema}" FROM "${role}"`);await db.runner.query(`DROP ROLE "${role}"`);}
    await closeDbForTests();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
