import {isStarterOffering} from './category-starter';
import {runtimeAll,runtimeGet} from './runtime-sql';

// Demo businesses and the reserved identifiers written by the fixture seed.
export const seededInquirySql = `EXISTS(SELECT 1 FROM businesses example_owner
  WHERE example_owner.id=i.business_id AND example_owner.is_demo=1
  AND (i.idempotency_key IN ('seed-' || example_owner.handle,'demo-coverage-' || example_owner.handle)
    OR (i.idempotency_key ~ '^scale-inquiry-[0-9]+$' AND i.contact ~ '^demo-buyer-[0-9]+@example[.]test$'))) `;
export const seededSupportThreadSql = `COALESCE(b.is_demo=1,FALSE) AND c.public_ref ~ '^DEMO-SUP-[0-9]{5}$'`;
export const seededSupportSql = `${seededSupportThreadSql}
  AND NOT EXISTS(SELECT 1 FROM support_messages example_message WHERE example_message.conversation_id=c.id
    AND COALESCE(example_message.idempotency_key,'') !~ '^demo-support-(client|staff)-[0-9]+$')`;
export const seededStaffSql = `lower(u.email) ~ '^(team|operations)-[0-9]+@demo[.]mirtpage[.]local$'`;

export async function workspaceExampleProductIds(businessId: number) {
  const products=await runtimeAll<{id:number;name:string;description:string;is_demo:number}>(`
    SELECT p.id,p.name,p.description,b.is_demo FROM products p
    JOIN businesses b ON b.id=p.business_id
    LEFT JOIN collections c ON c.id=p.collection_id AND c.business_id=b.id
    WHERE p.business_id=? AND (b.is_demo=1 OR (b.status='draft' AND c.slug='sample-collection'))`,[businessId]);
  return products.filter(product=>product.is_demo===1||isStarterOffering(product.name,product.description)).map(product=>product.id);
}

export async function hasPracticeInquiry(businessId:number) {
  return Boolean(await runtimeGet(`SELECT 1 FROM business_onboarding_profiles WHERE business_id=?`,[businessId]));
}
