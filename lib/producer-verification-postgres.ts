import type { OwnerProducerVerification, ProducerCaseStatus } from '@africmade/contracts';
import {
  activeProducerCases, canReviewProducers, hasExampleVerification, producerCanSubmit, producerReviewCommand, producerSubmission,
  ProducerVerificationError, type ProducerReviewAction,
} from './producer-verification';
import { runtimeAll, runtimeGet, runtimeRun, runtimeTransaction } from './runtime-sql';
import { normalizePageRequest, pageResult, pageWindow } from './pagination';
import type { SessionUser } from './types';

type CaseRow = {
  business_id: number; business_name: string; current_name: string; handle: string;
  owner_user_id: number | null; current_is_demo: number;
  assigned_user_id: number | null; assigned_name: string | null; active_assignee: number | null;
  description: string; evidence_url: string; additional_url: string; owner_note: string;
  status: ProducerCaseStatus; version: number; updated_at: number;
};
type CurrentReviewer = {access_role: SessionUser['access_role']};
type ReviewEvent = {version: number; action: ProducerReviewAction | 'submit'; actor_name: string | null; created_at: number; note: string};

const caseSelect = `SELECT v.*,b.name current_name,b.is_demo current_is_demo,b.handle,u.name assigned_name,
  CASE WHEN ap.access_role='team_member' AND ap.staff_disabled_at IS NULL
    AND s.enabled=1 AND s.queue_scope IN ('support','all') THEN u.id END active_assignee
  FROM producer_verifications v JOIN businesses b ON b.id=v.business_id
  LEFT JOIN users u ON u.id=v.assigned_user_id
  LEFT JOIN user_access_profiles ap ON ap.user_id=u.id
  LEFT JOIN support_agent_settings s ON s.user_id=u.id`;

function denied(): never { throw new ProducerVerificationError('Producer verification access denied.',403); }
function stale(): never { throw new ProducerVerificationError('This verification changed. Refresh and try again.',409); }

async function currentOwner(actor: SessionUser, lock = false) {
  if (actor.access_role !== 'client' || !actor.business_id) return denied();
  const business = await runtimeGet<{id: number; name: string; is_demo: number}>(`
    SELECT b.id,b.name,b.is_demo FROM businesses b JOIN users u ON u.business_id=b.id
    JOIN user_access_profiles p ON p.user_id=u.id
    WHERE u.id=? AND b.id=? AND u.role='owner' AND p.access_role='client' AND p.staff_disabled_at IS NULL
    ${lock ? 'FOR SHARE OF u,p,b' : ''}`, [actor.id,actor.business_id]);
  if (!business) return denied();
  return business;
}

async function currentReviewer(actor: SessionUser, lock = false) {
  if (!canReviewProducers(actor)) return denied();
  const profile = await runtimeGet<CurrentReviewer>(`
    SELECT access_role FROM user_access_profiles WHERE user_id=? AND staff_disabled_at IS NULL
    ${lock ? 'FOR SHARE' : ''}`, [actor.id]);
  if (!profile || profile.access_role !== actor.access_role) return denied();
  if (profile.access_role === 'team_member') {
    const queue = await runtimeGet<{queue_scope: SessionUser['staff_queue_scope']}>(`
      SELECT queue_scope FROM support_agent_settings WHERE user_id=? AND enabled=1 AND queue_scope IN ('support','all')
      ${lock ? 'FOR SHARE' : ''}`, [actor.id]);
    if (!queue) return denied();
  }
  return { admin:profile.access_role === 'platform_admin', manager:profile.access_role !== 'team_member' };
}

function ownerResult(row: CaseRow | undefined, available: boolean): OwnerProducerVerification {
  return { available, status: !row ? 'not_started' : row.business_name !== row.current_name ? 'name_changed' : row.status,
    version: row?.version ?? 0, description: row?.description ?? '', evidenceUrl: row?.evidence_url ?? '',
    additionalUrl: row?.additional_url ?? '', ownerNote: row?.owner_note ?? '' };
}

async function appendEvent(businessId: number, version: number, actorId: number, action: ReviewEvent['action'],
  assignedUserId: number | null, note: string, now: number, submission: string | null = null) {
  await runtimeRun(`INSERT INTO producer_verification_events(business_id,version,actor_user_id,action,assigned_user_id,note,created_at,submission)
    VALUES(?,?,?,?,?,?,?,?::jsonb)`, [businessId,version,actorId,action,assignedUserId,note,now,submission]);
}

export async function readOwnerProducerVerification(actor: SessionUser) {
  return runtimeTransaction(async () => {
    const business = await currentOwner(actor,true);
    if (Number(business.is_demo)) return ownerResult(undefined,false);
    return ownerResult(await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=?',[business.id]),true);
  });
}

export async function submitProducerVerification(actor: SessionUser, raw: Parameters<typeof producerSubmission>[0]) {
  const command = producerSubmission(raw);
  return runtimeTransaction(async () => {
    const business = await currentOwner(actor,true);
    if (Number(business.is_demo)) throw new ProducerVerificationError('Verification is available for real businesses.',403);
    await runtimeRun('SELECT pg_advisory_xact_lock(hashtextextended(?,0))',[`producer-verification:${business.id}`]);
    const row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v',[business.id]);
    const current = ownerResult(row,true);
    const sameSubmission = row && row.business_name === business.name && row.owner_user_id === actor.id &&
      row.description === command.description && row.evidence_url === command.evidenceUrl && row.additional_url === command.additionalUrl;
    if (command.version !== current.version) {
      if (sameSubmission) return current;
      return stale();
    }
    if (!producerCanSubmit(current.status)) return stale();
    const version = current.version+1, now = Date.now();
    await runtimeRun(`INSERT INTO producer_verifications(business_id,business_name,owner_user_id,description,evidence_url,additional_url,status,version,updated_at)
      VALUES(?,?,?,?,?,?,'submitted',?,?) ON CONFLICT (business_id) DO UPDATE SET
      business_name=excluded.business_name,owner_user_id=excluded.owner_user_id,description=excluded.description,
      evidence_url=excluded.evidence_url,additional_url=excluded.additional_url,status='submitted',
      assigned_user_id=NULL,owner_note='',version=excluded.version,updated_at=excluded.updated_at`,
    [business.id,business.name,actor.id,command.description,command.evidenceUrl,command.additionalUrl,version,now]);
    await appendEvent(business.id,version,actor.id,'submit',null,'',now,JSON.stringify({
      businessName:business.name, description:command.description, evidenceUrl:command.evidenceUrl, additionalUrl:command.additionalUrl,
    }));
    return { available:true, status:'submitted' as const, version, description:command.description,
      evidenceUrl:command.evidenceUrl,additionalUrl:command.additionalUrl,ownerNote:'' };
  });
}

export async function browseProducerVerifications(actor: SessionUser, input: {page?: string; status?: string; q?: string; businessId?: number}) {
  const authority = await currentReviewer(actor);
  const request = normalizePageRequest({page:input.page},12);
  const search = String(input.q ?? '').trim().slice(0,120).toLowerCase();
  const status = ['submitted','in_review','recommended','needs_changes','verified','revoked','all'].includes(input.status ?? '') ? input.status! : 'active';
  const where = input.businessId ? 'v.business_id=?' : `
    ${status === 'active' ? "v.status IN ('submitted','in_review','recommended')" : status === 'all' ? 'TRUE' : 'v.status=?'}
    ${search ? " AND (strpos(lower(b.name),?)>0 OR strpos(lower(b.handle),?)>0)" : ''}`;
  const params = input.businessId ? [input.businessId] : [...(['all','active'].includes(status) ? [] : [status]), ...(search ? [search,search] : [])];
  const count = await runtimeGet<{total: number}>(`
    SELECT count(*) total FROM producer_verifications v JOIN businesses b ON b.id=v.business_id WHERE ${where}`, params);
  const total = Number(count?.total ?? 0);
  const window = pageWindow(total,request);
  const rows = await runtimeAll<CaseRow>(`${caseSelect} WHERE ${where} ORDER BY v.updated_at DESC,v.business_id LIMIT ? OFFSET ?`,
    [...params,window.limit,window.offset]);
  const items = rows.map(row => {
    const ownsReview = row.active_assignee === actor.id;
    const evidenceAllowed = authority.manager || ownsReview;
    return {
      businessId:row.business_id, businessName:row.current_name, handle:row.handle, submittedName:row.business_name,
      status:row.status, version:row.version, assignedUserId:row.active_assignee,
      assignedName:row.active_assignee ? row.assigned_name : null, updatedAt:Number(row.updated_at),
      ownsReview, evidence: evidenceAllowed ? { description:row.description,evidenceUrl:row.evidence_url,additionalUrl:row.additional_url,ownerNote:row.owner_note } : null,
    };
  });
  const selected = input.businessId ? items[0] : undefined;
  const history = selected?.evidence ? await runtimeAll<ReviewEvent>(`
    SELECT e.version,e.action,u.name actor_name,e.created_at,e.note FROM producer_verification_events e
    LEFT JOIN users u ON u.id=e.actor_user_id WHERE e.business_id=? ORDER BY e.version DESC LIMIT 30`,[selected.businessId]) : [];
  const reviewers = authority.manager ? await runtimeAll<{id: number; name: string}>(`
    SELECT u.id,u.name FROM users u JOIN user_access_profiles p ON p.user_id=u.id
    JOIN support_agent_settings s ON s.user_id=u.id
    WHERE p.access_role='team_member' AND p.staff_disabled_at IS NULL AND s.enabled=1
    AND s.queue_scope IN ('support','all') ORDER BY u.name,u.id LIMIT 100`) : [];
  return { page:pageResult(items,total,request),history,reviewers,authority,status,selected };
}

export async function reviewProducerVerification(actor: SessionUser, raw: Parameters<typeof producerReviewCommand>[0]) {
  const command = producerReviewCommand(raw);
  await runtimeTransaction(async () => {
    const {manager,admin} = await currentReviewer(actor,true);
    const {action,businessId,version,note,assignedUserId} = command;
    if ((action === 'approve' || action === 'revoke') && !admin || action === 'assign' && !manager) return denied();
    const row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v FOR SHARE OF b',[businessId]);
    if (!row) throw new ProducerVerificationError('Verification case not found.',404);
    if (row.version !== version) return stale();
    if (action === 'revoke' ? row.status !== 'verified' : !activeProducerCases.some(status => status === row.status)) return stale();
    if (action === 'approve' && row.business_name !== row.current_name) {
      throw new ProducerVerificationError('The business name changed. Request new evidence before approval.',409);
    }
    if (action === 'approve' && Number(row.current_is_demo)) {
      throw new ProducerVerificationError('Verification is available for real businesses.',409);
    }
    let status: ProducerCaseStatus = row.status, nextAssignee = row.active_assignee;
    if (action === 'claim') {
      if (manager || nextAssignee || row.status === 'recommended') return denied();
      status = 'in_review';
      nextAssignee = actor.id;
    } else if (action === 'assign') {
      if (!await runtimeGet(`SELECT p.user_id FROM user_access_profiles p JOIN support_agent_settings s ON s.user_id=p.user_id
        WHERE p.user_id=? AND p.access_role='team_member' AND p.staff_disabled_at IS NULL AND s.enabled=1
        AND s.queue_scope IN ('support','all') FOR SHARE OF p,s`,[assignedUserId])) {
        throw new ProducerVerificationError('Choose an eligible support reviewer.');
      }
      status = 'in_review';
      nextAssignee = assignedUserId;
    } else {
      if (!manager && (nextAssignee !== actor.id || row.status !== 'in_review')) return denied();
      const outcome = {request_changes:'needs_changes',recommend:'recommended',approve:'verified',revoke:'revoked'} as const;
      status = outcome[action];
      if (status === 'needs_changes' || status === 'verified' || status === 'revoked') nextAssignee = null;
    }
    const ownerNote = status === 'needs_changes' || status === 'revoked' ? note : '';
    const now = Date.now();
    await runtimeRun(`UPDATE producer_verifications SET status=?,assigned_user_id=?,owner_note=?,version=version+1,updated_at=?
      WHERE business_id=?`, [status,nextAssignee,ownerNote,now,businessId]);
    await appendEvent(businessId,version+1,actor.id,action,nextAssignee,note,now);
  });
}

/** Public projection is separate from the review DTO and from cached market results. */
export const verifiedProducerProjectionPredicate = `v.status='verified' AND v.business_name=b.name AND b.is_demo=0 AND b.status='active'`;

export async function verifiedProducerBusinessIds(businessIds: readonly number[]) {
  if (!businessIds.length) return new Set<number>();
  const rows = await runtimeAll<{business_id: number}>(`
    SELECT v.business_id FROM producer_verifications v JOIN businesses b ON b.id=v.business_id
    WHERE ${verifiedProducerProjectionPredicate}
      AND v.business_id IN (${businessIds.map(() => '?').join(',')})`,businessIds);
  return new Set(rows.map(row => row.business_id));
}

type PublicShowroom = {id: number; handle: string; isDemo?: boolean};
type ProducerMarket<T extends {showrooms: PublicShowroom[]}> = Omit<T,'showrooms'> & {
  showrooms: Array<T['showrooms'][number] & {producerVerified: boolean; exampleVerification: boolean}>;
};

export async function withProducerMapStatus<T extends {showrooms: PublicShowroom[]}>(view: T): Promise<ProducerMarket<T>> {
  const eligible = [...new Set(view.showrooms.filter(shop=>!shop.isDemo).map(shop=>shop.id))];
  const verified = await verifiedProducerBusinessIds(eligible);
  const showrooms: Array<T['showrooms'][number]> = view.showrooms;
  return { ...view, showrooms:showrooms.map(shop=>({
    ...shop,
    producerVerified: !shop.isDemo && verified.has(shop.id),
    exampleVerification: hasExampleVerification(shop.handle, shop.isDemo),
  })) };
}

export async function producerCasesRequiringDecision(actor: SessionUser) {
  if (!(await currentReviewer(actor)).admin) return denied();
  return runtimeAll<{id: number; target_id: number; label: string; owner: string | null; since: number}>(`
    SELECT v.business_id id,v.business_id target_id,b.name label,u.name owner,v.updated_at since
    FROM producer_verifications v JOIN businesses b ON b.id=v.business_id
    LEFT JOIN users u ON u.id=v.assigned_user_id
    WHERE v.status='recommended' ORDER BY v.updated_at,v.business_id LIMIT 6`);
}
