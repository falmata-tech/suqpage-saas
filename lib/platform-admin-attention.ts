import { authDriver } from './config';
import { BUSINESS_SUPPORT_SQL } from './retired-transport';
import { runtimeAll, runtimeGet } from './runtime-sql';
import { SUPPORT_ACTIVE_ASSIGNMENT_JOIN, SUPPORT_RESPONSE_DEADLINE_SQL } from './support-response-sql';
import type { SessionUser } from './types';

type AttentionItem = {
  id: number;
  target_id: number;
  label: string;
  owner: string | null;
  since: number | null;
};

export async function getPlatformAdminAttention(actor: SessionUser, now = Date.now()) {
  if (actor.access_role !== 'platform_admin' || !await runtimeGet("SELECT user_id FROM user_access_profiles WHERE user_id=? AND access_role='platform_admin'",[actor.id])) throw new Error('Platform administrator access required.');
  const [support,reports,invitations,accounts] = await Promise.all([
    runtimeAll<AttentionItem>(`
      SELECT c.id,c.id target_id,c.subject label,u.name owner,c.awaiting_staff_since since
      FROM support_conversations c LEFT JOIN users u ON u.id=c.assigned_user_id
      ${SUPPORT_ACTIVE_ASSIGNMENT_JOIN}
      WHERE ${BUSINESS_SUPPORT_SQL} AND c.status IN ('waiting','open') AND c.resolved_at IS NULL
        AND c.awaiting_staff_since IS NOT NULL AND ${SUPPORT_RESPONSE_DEADLINE_SQL}<=?
      ORDER BY c.awaiting_staff_since,c.id LIMIT 5
    `,[now]),
    runtimeAll<AttentionItem>(`
      SELECT r.id,r.id target_id,COALESCE(NULLIF(r.product_name,''),r.business_name) || ' · RPT-' || UPPER(LEFT(r.receipt,8)) label,
        u.name owner,COALESCE(r.escalated_at,r.created_at) since
      FROM content_reports r LEFT JOIN users u ON u.id=r.escalated_to
      WHERE r.status IN ('open','review') AND (r.assigned_user_id IS NULL OR r.escalated_at IS NOT NULL)
      ORDER BY (r.escalated_at IS NOT NULL) DESC,COALESCE(r.escalated_at,r.created_at),r.id LIMIT 5
    `),
    runtimeAll<AttentionItem>(`
      SELECT i.id,i.business_id target_id,b.name label,u.name owner,i.created_at since
      FROM client_invitations i JOIN businesses b ON b.id=i.business_id
      LEFT JOIN users u ON u.id=i.created_by_user_id
      WHERE i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at>?
      ORDER BY i.created_at,i.id LIMIT 5
    `,[now]),
    authDriver() === 'supabase' ? runtimeAll<AttentionItem>(`
      SELECT u.id,b.id target_id,b.name label,u.name owner,
        COALESCE(c.requested_at,CASE WHEN u.created_at ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}' THEN (extract(epoch FROM u.created_at::timestamptz)*1000)::bigint END) since
      FROM users u JOIN user_access_profiles p ON p.user_id=u.id AND p.access_role='client'
      JOIN businesses b ON b.id=u.business_id
      LEFT JOIN owner_email_change_requests c ON c.user_id=u.id AND c.state<>'reconciled' AND c.expires_at<=?
      WHERE c.user_id IS NOT NULL OR NOT EXISTS(
        SELECT 1 FROM auth_identity_links l WHERE l.user_id=u.id AND l.provider='supabase'
      )
      ORDER BY since,u.id LIMIT 5
    `,[now]) : [],
  ]);
  return {support,reports,invitations,accounts};
}
