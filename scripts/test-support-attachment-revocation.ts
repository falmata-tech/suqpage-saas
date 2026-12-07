import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {getDb,closeDbForTests} from './testing/postgres-fixture';
import {runtimeUserById} from '../lib/catalog-runtime';
import {createSupportConversation,updateSupportAgentSetting} from '../lib/support';
import {stageSupportAttachment} from '../lib/support-media';
import {FileMediaObjectStore} from '../lib/media-storage';
import {nativeSupportAttachment} from '../lib/mobile/support-attachments';

async function main(){
 const db=await getDb(),root=fs.mkdtempSync(path.join(os.tmpdir(),'africmade-private-file-'));
 const prior={driver:process.env.SUQPAGE_MEDIA_DRIVER,root:process.env.SUQPAGE_MEDIA_ROOT,auth:process.env.SUQPAGE_AUTH_DRIVER};
 process.env.SUQPAGE_MEDIA_DRIVER='filesystem';process.env.SUQPAGE_MEDIA_ROOT=root;process.env.SUQPAGE_AUTH_DRIVER='local';
 const original=FileMediaObjectStore.prototype.read;
 try{
  const business=Number((await db.prepare("INSERT INTO businesses(handle,name,design_key,status) VALUES('attachment-audit','Attachment audit','composition','active')").run()).insertedId);
  const actor=async(role:'client'|'team_member'|'operations_manager')=>{const id=Number((await db.prepare("INSERT INTO users(email,password_hash,name,role,business_id,must_change_password) VALUES(?,'unused','Local attachment audit',?,?,0)").run(crypto.randomUUID()+'@example.test',role==='client'?'owner':'admin',role==='client'?business:null)).insertedId);await db.prepare('INSERT INTO user_access_profiles(user_id,access_role) VALUES(?,?)').run(id,role);return(await runtimeUserById(id))!;};
  const owner=await actor('client'),staff=await actor('team_member'),manager=await actor('operations_manager');
  await updateSupportAgentSetting(manager,{userId:staff.id,enabled:true,queueScope:'support'});
  const staged=await stageSupportAttachment(new File(['%PDF-1.7\nLocal evidence\n%%EOF'],'audit.pdf',{type:'application/pdf'}));assert.ok(staged);
  const chat=await createSupportConversation(owner,{subject:'Local file boundary audit',message:'Owned disposable evidence.',idempotencyKey:crypto.randomUUID(),attachment:staged});
  const file=await db.prepare('SELECT a.id FROM support_attachments a JOIN support_messages m ON m.id=a.message_id WHERE m.conversation_id=?').get(chat.id);assert.ok(file);
  const opened=await nativeSupportAttachment(staff,chat.id,Number(file.id));assert.equal(opened.status,200);assert.ok((await opened.arrayBuffer()).byteLength>0);
  let storageReads=0;
  FileMediaObjectStore.prototype.read=async function(...args){const data=await original.apply(this,args);storageReads++;await db.prepare('UPDATE user_access_profiles SET staff_disabled_at=? WHERE user_id=?').run(Date.now(),staff.id);return data;};
  await assert.rejects(()=>nativeSupportAttachment(staff,chat.id,Number(file.id)),{code:'not_found'},'A real persisted disable during file I/O must deny the already-started request');assert.equal(storageReads,1);
  const saved=await db.prepare('SELECT staff_disabled_at FROM user_access_profiles WHERE user_id=?').get(staff.id);assert.ok(Number(saved.staff_disabled_at)>0);
  console.log('PASS private attachment: actual local file/isolated PostgreSQL, initial allowed bytes, persisted staff disable during storage, denied response and authoritative readback.');
 }finally{
  FileMediaObjectStore.prototype.read=original;
  for(const[key,value]of Object.entries({SUQPAGE_MEDIA_DRIVER:prior.driver,SUQPAGE_MEDIA_ROOT:prior.root,SUQPAGE_AUTH_DRIVER:prior.auth})){if(value===undefined)delete process.env[key];else process.env[key]=value;}
  fs.rmSync(root,{recursive:true,force:true});await closeDbForTests();
 }
}
main().catch(error=>{console.error(error instanceof assert.AssertionError?error.message:'Private-file integration fixture failed.');process.exitCode=1;});
