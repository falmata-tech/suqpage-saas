import assert from 'node:assert/strict';
import sharp from 'sharp';
import { readProducerEvidenceUpload } from '../lib/producer-verification-evidence';
import { ProducerVerificationError } from '../lib/producer-verification';
import {
  browseProducerVerifications, readOwnerProducerVerification, readProducerEvidence, readVerifiedProducerChecks,
  readVerifiedProducerChecksForBusinesses, reviewProducerVerification, submitProducerCheck, submitProducerVerification,
} from '../lib/producer-verification-postgres';
import { handleMobileRequest } from '../lib/mobile/router';
import type { SessionUser } from '../lib/types';
import { getDb, closeDbForTests } from './testing/postgres-fixture';

const status = (code: number) => (error: unknown) => error instanceof ProducerVerificationError && error.status === code;
const none = {location:false,businessLicense:false,ownerIdentity:false};

async function main() {
  const db = await getDb();
  try {
    const {insertedId:businessId} = await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('private-check-producer','Private Check Producer','composition','active')").run();
    const {insertedId:otherId} = await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('unrelated-check-producer','Other Producer','composition','active')").run();
    async function actor(name: string, access_role: SessionUser['access_role'], business_id: number | null = null): Promise<SessionUser> {
      const email = `${name}@example.test`, role = access_role === 'client' ? 'owner' : 'admin';
      const {insertedId:id} = await db.prepare('INSERT INTO users(email,password_hash,name,role,business_id,must_change_password) VALUES(?,?,?,?,?,0)')
        .run(email,'synthetic',name,role,business_id);
      await db.prepare('INSERT INTO user_access_profiles(user_id,access_role) VALUES(?,?)').run(id,access_role);
      const staff_queue_scope = access_role === 'team_member' ? 'support' : null;
      if (staff_queue_scope) await db.prepare("INSERT INTO support_agent_settings(user_id,enabled,queue_scope,updated_at) VALUES(?,1,'support',1)").run(id);
      return {id,name,email,role,business_id,access_role,staff_queue_scope,must_change_password:0};
    }
    const owner = await actor('checks-owner','client',businessId);
    const neighbor = await actor('checks-neighbor','client',otherId);
    const staff = await actor('checks-staff','team_member');
    const otherStaff = await actor('checks-unassigned','team_member');
    const admin = await actor('checks-admin','platform_admin');
    const manager = await actor('checks-manager','operations_manager');
    const image = await sharp({create:{height:24,width:32,channels:3,background:'#c0623d'}}).withMetadata().png().toBuffer();
    const document = new File([new Uint8Array(image)],'do-not-expose-my-national-id.png',{type:'image/png'});
    assert.ok((await sharp(image).metadata()).exif);
    const submission = (version: number, check: string, file = document) => ({version,check,document:file});
    const submit = (version: number, check: string) => submitProducerCheck(owner,submission(version,check));
    const review = (actor:SessionUser,version:number,action:string,check?:string,note?:string) =>
      reviewProducerVerification(actor,{businessId,version,action,check,note});
    const evidence = (actor:SessionUser,version:number,check='ownerIdentity') => readProducerEvidence(actor,{businessId,version,check});
    const confirmed = () => readVerifiedProducerChecks(businessId);
    await assert.rejects(submit(0,'location'),status(409));
    await assert.rejects(submitProducerCheck({...neighbor,business_id:businessId},submission(0,'ownerIdentity')),status(403));
    await assert.rejects(submitProducerCheck(owner,submission(0,'ownerIdentity',new File(['<svg xmlns="http://www.w3.org/2000/svg"/>'],'identity.svg',{type:'image/png'}))),status(400));
    await assert.rejects(submitProducerCheck(owner,submission(0,'ownerIdentity',new File([new Uint8Array(1048577)],'large.png',{type:'image/png'}))),status(413));
    const form = new FormData(); form.set('version','0'); form.set('check','ownerIdentity'); form.set('document',document);
    const exampleRequest = () => new Request('http://127.0.0.1/api/mobile/v1/owner/producer-verification/evidence',{
      method:'POST',headers:{Authorization:'Bearer synthetic-fixture-token-no-real-identity'},body:form});
    const parsed = await readProducerEvidenceUpload(exampleRequest());
    assert.equal(parsed.check,'ownerIdentity');
    const identity = {verify:async()=>({id:'synthetic-provider-id',email:owner.email}),linked:async()=>owner.id,user:async()=>owner};
    const response = await handleMobileRequest(exampleRequest(),['owner','producer-verification','evidence'],{identity});
    assert.equal(response.status,200);
    const first = await response.json();
    assert.equal(first.version,1);
    assert.deepEqual(first.checks.ownerIdentity,{status:'submitted',hasEvidence:true,ownerNote:''});
    assert.doesNotMatch(JSON.stringify(first),/do-not-expose|mime|photo|digest/);
    assert.equal((await submit(0,'ownerIdentity')).version,1);
    await assert.rejects(submit(1,'ownerIdentity'),status(409));
    await assert.rejects(submitProducerVerification(owner,{version:1,description:'This old client cannot replace private evidence.',evidenceUrl:'https://example.com/public'}),status(409));
    assert.deepEqual(await confirmed(),none);
    await assert.rejects(evidence(owner,1),status(403));
    await assert.rejects(evidence(otherStaff,1),status(404));
    assert.deepEqual((await browseProducerVerifications(otherStaff,{businessId})).selected?.checks.ownerIdentity,
      {status:'submitted',hasEvidence:false,ownerNote:''});
    const sanitized = await evidence(manager,1);
    assert.equal(sanitized.mimeType,'image/png');
    assert.equal((await sharp(sanitized.photo).metadata()).exif,undefined);
    await review(staff,1,'claim');
    await assert.rejects(evidence(staff,1),status(409));
    assert.deepEqual(await evidence(staff,2),sanitized);
    await assert.rejects(review(staff,2,'approve_check','ownerIdentity','Not permitted.'),status(403));
    await review(staff,2,'recommend_check','ownerIdentity');
    await review(admin,3,'approve_check','ownerIdentity','The national ID photo matches the account owner.');
    assert.deepEqual(await confirmed(),{...none,ownerIdentity:true});

    await db.prepare(`INSERT INTO business_discovery_profiles(business_id,city,zone,region,country_code,latitude,longitude,approved_at,updated_at)
      VALUES(?,'Addis Ababa','','Addis Ababa','ET',9.03,38.75,1,1)`).run(businessId);
    assert.equal((await submit(4,'location')).version,5);
    assert.equal((await submit(5,'businessLicense')).version,6);
    await review(manager,6,'request_check_changes','businessLicense','Please submit a readable copy.');
    assert.equal((await readOwnerProducerVerification(owner)).checks?.businessLicense.ownerNote,'Please submit a readable copy.');
    assert.deepEqual(await confirmed(),{...none,ownerIdentity:true});
    await submit(7,'businessLicense');
    await review(admin,8,'approve_check','location','Location evidence matches the saved business location.');
    await review(admin,9,'approve_check','businessLicense','Registered business name matches the reviewed license.');
    assert.deepEqual(await confirmed(),{location:true,businessLicense:true,ownerIdentity:true});
    assert.equal((await readVerifiedProducerChecksForBusinesses([businessId,otherId])).has(otherId),false);
    assert.deepEqual(await readVerifiedProducerChecks(otherId),none);
    assert.equal((await db.prepare('SELECT count(*) n FROM producer_verification_documents WHERE business_id=?').get(businessId)).n,3);
    const events = (await browseProducerVerifications(admin,{businessId})).history;
    assert.equal(events[0].check_kind,'businessLicense');
    assert.doesNotMatch(JSON.stringify(events),/do-not-expose|mime_type|digest/);
    await db.prepare("UPDATE business_discovery_profiles SET city='Adama',approved_at=2 WHERE business_id=?").run(businessId);
    assert.deepEqual(await confirmed(),{location:false,businessLicense:true,ownerIdentity:true});
    await assert.rejects(evidence(admin,10,'location'),status(404));
    await db.prepare("UPDATE businesses SET name='Producer renamed' WHERE id=?").run(businessId);
    assert.deepEqual(await confirmed(),{location:false,businessLicense:false,ownerIdentity:true});
    await review(admin,10,'revoke_check','ownerIdentity','Approval was revoked after rechecking.');
    assert.deepEqual(await confirmed(),none);
    await assert.rejects(review(admin,10,'approve_check','ownerIdentity','Stale action.'),status(409));
    await submit(11,'ownerIdentity');
    await review(admin,12,'approve_check','ownerIdentity','Replacement evidence matches the account owner.');
    await db.prepare('UPDATE user_access_profiles SET staff_disabled_at=1 WHERE user_id=?').run(staff.id);
    await assert.rejects(evidence(staff,13),status(403));
    await db.prepare('UPDATE users SET business_id=? WHERE id=?').run(otherId,owner.id);
    assert.deepEqual(await confirmed(),none);
    await assert.rejects(evidence(admin,13),status(404));
    await db.prepare('DELETE FROM users WHERE id=?').run(owner.id);
    assert.equal(await db.prepare("SELECT 1 FROM producer_verification_documents WHERE business_id=? AND check_kind='ownerIdentity'").get(businessId),undefined);
    await db.prepare('DELETE FROM businesses WHERE id=?').run(businessId);
    assert.equal((await db.prepare('SELECT count(*) n FROM producer_verification_documents WHERE business_id=?').get(businessId)).n,0);
    for (const {rolname} of await db.prepare("SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated','service_role')").all()) {
      for (const table of ['producer_verification_checks','producer_verification_documents']) {
        assert.ok((await db.prepare("SELECT NOT has_table_privilege(?,current_schema()||'.'||?,'SELECT') value").get(rolname,table)).value);
      }
    }
    console.log('Private producer checks passed independent transitions, schema privileges, bounded uploads, active reviewer access, and public invalidation.');
  } finally { await closeDbForTests(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
