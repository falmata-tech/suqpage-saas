import type {ProducerVerificationChecks, ShowroomVerification} from '@africmade/contracts';
import {runtimeGet,runtimeRun,runtimeTransaction} from './runtime-sql';
import {ownerPageEditorEnabled} from './owner-page-runtime';
import {readVerifiedProducerChecks} from './producer-verification-postgres';

export function verificationRevision(checks?: ProducerVerificationChecks | ShowroomVerification) {
 const verified = (value: unknown) => value === true || value === 'verified';
 const bits = [checks?.location,checks?.businessLicense,checks?.ownerIdentity].map(value => Number(verified(value))).join('');
 return bits === '000' ? '' : `:${bits}`;
}
export const publicShopRevision = (id:number, handle:string, contentVersion:number, pageRevision:number, checks?:ProducerVerificationChecks | ShowroomVerification) =>
  `${id}:${handle}:${contentVersion}:${pageRevision}${verificationRevision(checks)}`;
/** Public active data only; a private draft or message cannot alter this value. */
export async function readPublicShopRevision(handle:string){
 if(!/^@?[a-z0-9-]{3,80}$/.test(handle))return null;
 return runtimeTransaction(async () => {
  await runtimeRun('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY');
  const row=await runtimeGet<{id:number;handle:string;content_version:number;revision:number;is_demo:number}>(`SELECT b.id,b.handle,b.content_version,b.is_demo,
   COALESCE((SELECT MAX(revision) FROM owner_page_publications WHERE business_id=b.id),0) revision
   FROM businesses b JOIN business_handles h ON h.business_id=b.id WHERE h.handle=lower(?) AND b.status='active'`,[handle.replace(/^@/,'')]);
  if (!row) return null;
  const checks = row.is_demo ? undefined : await readVerifiedProducerChecks(row.id);
  return publicShopRevision(row.id,row.handle,row.content_version,ownerPageEditorEnabled()?row.revision:0,checks);
 });
}
