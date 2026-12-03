import type { OwnerProducerVerification, ProducerCaseStatus, ProducerCheckReviews, ProducerCheckStatus, ProducerVerificationCheck, ProducerVerificationChecks } from '@africmade/contracts';
import {
  activeProducerCases, canReviewProducers, hasExampleVerification, producerCanSubmit, producerReviewCommand, producerSubmission,
  emptyProducerCheckReviews, emptyProducerVerificationChecks, isProducerCheckAction, parseProducerVerificationCheck, producerInteger,
  ProducerVerificationError, type ProducerCheckAction, type ProducerReviewAction,
} from './producer-verification';
import { prepareProducerEvidence } from './producer-verification-evidence';
import { runtimeAll, runtimeGet, runtimeRun, runtimeTransaction } from './runtime-sql';
import { normalizePageRequest, pageResult, pageWindow } from './pagination';
import type { SessionUser } from './types';

type CaseRow = {
  business_id: number; business_name: string; current_name: string; handle: string;
  owner_user_id: number | null; current_is_demo: number;
  assigned_user_id: number | null; assigned_name: string | null; active_assignee: number | null;
  description: string; evidence_url: string; additional_url: string; owner_note: string;
  status: ProducerCaseStatus; version: number; updated_at: number; private_checks: boolean;
};
type CurrentReviewer = {access_role: SessionUser['access_role']};
type ReviewEvent = {version: number; action: ProducerReviewAction | 'submit' | 'submit_check'; check_kind: ProducerVerificationCheck | null; actor_name: string | null; created_at: number; note: string};
type CheckRow = {check_kind:ProducerVerificationCheck;status:Exclude<ProducerCheckStatus,'not_started'>;owner_note:string;subject_current:boolean};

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

function ownerResult(row: CaseRow | undefined, available: boolean, checks = emptyProducerCheckReviews()): OwnerProducerVerification {
  return { available, status: !row ? 'not_started' : !row.private_checks && row.business_name !== row.current_name ? 'name_changed' : row.status,
    version: row?.version ?? 0, description: row?.description ?? '', evidenceUrl: row?.evidence_url ?? '',
    additionalUrl: row?.additional_url ?? '', ownerNote: row?.owner_note ?? '', checks };
}

async function appendEvent(businessId: number, version: number, actorId: number, action: ReviewEvent['action'],
  assignedUserId: number | null, note: string, now: number, submission: string | null = null, check: ProducerVerificationCheck | null = null) {
  await runtimeRun(`INSERT INTO producer_verification_events(business_id,version,actor_user_id,action,assigned_user_id,note,created_at,submission,check_kind)
    VALUES(?,?,?,?,?,?,?,?::jsonb,?)`, [businessId,version,actorId,action,assignedUserId,note,now,submission,check]);
}

export async function readOwnerProducerVerification(actor: SessionUser) {
  return runtimeTransaction(async () => {
    const business = await currentOwner(actor,true);
    if (Number(business.is_demo)) return ownerResult(undefined,false);
    return ownerResult(await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=?',[business.id]),true,
      checkReviews(await readCheckRows(business.id)));
  });
}

export async function submitProducerVerification(actor: SessionUser, raw: Parameters<typeof producerSubmission>[0]) {
  const command = producerSubmission(raw);
  return runtimeTransaction(async () => {
    const business = await currentOwner(actor,true);
    if (Number(business.is_demo)) throw new ProducerVerificationError('Verification is available for real businesses.',403);
    await runtimeRun('SELECT pg_advisory_xact_lock(hashtextextended(?,0))',[`producer-verification:${business.id}`]);
    const row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v',[business.id]);
    if (row?.private_checks) throw new ProducerVerificationError('Open the latest verification screen to update your checks.',409);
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
      evidenceUrl:command.evidenceUrl,additionalUrl:command.additionalUrl,ownerNote:'',checks:emptyProducerCheckReviews() };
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
      ownsReview, privateChecks:row.private_checks, evidence: evidenceAllowed ? { description:row.description,evidenceUrl:row.evidence_url,additionalUrl:row.additional_url,ownerNote:row.owner_note } : null,
    };
  });
  const selected = input.businessId && items[0]
    ? {...items[0], checks:checkReviews(await readCheckRows(items[0].businessId),Boolean(items[0].evidence))}
    : undefined;
  const history = selected?.evidence ? await runtimeAll<ReviewEvent>(`
    SELECT e.version,e.action,e.check_kind,u.name actor_name,e.created_at,e.note FROM producer_verification_events e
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
    const {action,businessId,version,note,assignedUserId,check} = command;
    if ((action === 'approve' || action === 'revoke' || action === 'approve_check' || action === 'revoke_check') && !admin || action === 'assign' && !manager) return denied();
    const row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v FOR SHARE OF b',[businessId]);
    if (!row) throw new ProducerVerificationError('Verification case not found.',404);
    if (row.version !== version) return stale();
    if (isProducerCheckAction(action)) {
      if (!check) return stale();
      return reviewCheck(actor,row,{action,check,note},manager);
    }
    if (row.private_checks && action !== 'claim' && action !== 'assign') return stale();
    if (action === 'revoke' ? row.status !== 'verified' : !activeProducerCases.some(status => status === row.status)) return stale();
    if (action === 'approve' && row.business_name !== row.current_name) {
      throw new ProducerVerificationError('The business name changed. Request new evidence before approval.',409);
    }
    if (action === 'approve' && Number(row.current_is_demo)) {
      throw new ProducerVerificationError('Verification is available for real businesses.',409);
    }
    let status: ProducerCaseStatus = row.status, nextAssignee = row.active_assignee;
    if (action === 'claim') {
      if (manager || nextAssignee || row.status === 'recommended' && !row.private_checks) return denied();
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
    if (row.private_checks) {
      status = privateCaseStatus(await readCheckRows(businessId),nextAssignee);
      if (!activeProducerCases.some(active => active === status)) nextAssignee = null;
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

/** Compare only the current public mapping record, never a pending owner proposal. */
const locationSubject = `(
  SELECT jsonb_build_object('approvedAt',p.approved_at,'country',p.country_code,'cityId',p.city_id,
    'city',p.city,'region',p.region,'latitude',p.latitude,'longitude',p.longitude,
    'locationMode',location.location_mode,'placeId',location.place_id,
    'placeLatitude',location.place_latitude,'placeLongitude',location.place_longitude)
  FROM business_discovery_profiles p LEFT JOIN owner_location_proposals location ON location.business_id=p.business_id
  WHERE p.business_id=b.id AND p.approved_at>0 AND p.is_excluded=0 AND p.city<>''
    AND (location.business_id IS NULL OR location.version=location.reviewed_version)
)`;
const activeCaseOwner = `EXISTS (
  SELECT 1 FROM users u JOIN user_access_profiles ap ON ap.user_id=u.id
  WHERE u.id=c.submitted_by AND u.role='owner' AND u.business_id=b.id
    AND ap.access_role='client' AND ap.staff_disabled_at IS NULL
)`;
const currentCheckSubject = `CASE c.check_kind
  WHEN 'location' THEN ${locationSubject}
  WHEN 'businessLicense' THEN jsonb_build_object('name',b.name)
  WHEN 'ownerIdentity' THEN CASE WHEN ${activeCaseOwner} THEN jsonb_build_object('ownerId',c.submitted_by) END
END`;
const checkSubjectCurrent = `COALESCE(c.subject=(${currentCheckSubject}),FALSE)`;
const privateCheckTables = `producer_verification_checks c JOIN businesses b ON b.id=c.business_id`;

function readCheckRows(businessId: number) {
  return runtimeAll<CheckRow>(`SELECT c.check_kind,c.status,c.owner_note,${checkSubjectCurrent} subject_current
    FROM ${privateCheckTables} WHERE c.business_id=?`,[businessId]);
}

function checkReviews(rows: CheckRow[], evidenceAllowed = true): ProducerCheckReviews {
  const checks = emptyProducerCheckReviews();
  for (const row of rows) {
    if (row.subject_current) checks[row.check_kind] = {
      status:row.status, hasEvidence:evidenceAllowed, ownerNote:evidenceAllowed ? row.owner_note : '',
    };
  }
  return checks;
}

function privateCaseStatus(rows: CheckRow[], assignee: number | null): ProducerCaseStatus {
  const current = rows.filter(row=>row.subject_current).map(row=>row.status);
  if (current.includes('recommended')) return 'recommended';
  if (current.includes('submitted')) return assignee ? 'in_review' : 'submitted';
  if (current.includes('changes_requested')) return 'needs_changes';
  if (current.includes('verified')) return 'verified';
  if (current.includes('revoked')) return 'revoked';
  return 'needs_changes';
}

async function updatePrivateCase(row: CaseRow, assigned: number | null, rows: CheckRow[], now: number) {
  const status = privateCaseStatus(rows, assigned);
  const assignee = activeProducerCases.some(active=>active === status) ? assigned : null;
  await runtimeRun(`UPDATE producer_verifications SET status=?,assigned_user_id=?,version=version+1,updated_at=? WHERE business_id=?`,
    [status,assignee,now,row.business_id]);
  return {...row,status,active_assignee:assignee,version:row.version+1};
}

/** The case owns only a single current image of each kind; history never includes its contents, filename or digest. */
export async function submitProducerCheck(actor: SessionUser, input: {version:unknown;check:unknown;document:FormDataEntryValue|null}) {
  const version = producerInteger(input.version,0), check = parseProducerVerificationCheck(input.check);
  const allowed = await currentOwner(actor);
  if (Number(allowed.is_demo)) throw new ProducerVerificationError('Verification is available for real businesses.',403);
  const evidence = await prepareProducerEvidence(input.document);
  return runtimeTransaction(async () => {
    const business = await currentOwner(actor,true);
    if (Number(business.is_demo)) throw new ProducerVerificationError('Verification is available for real businesses.',403);
    await runtimeRun('SELECT pg_advisory_xact_lock(hashtextextended(?,0))',[`producer-verification:${business.id}`]);
    let row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v',[business.id]);
    const now = Date.now();
    if (check === 'location') await runtimeGet('SELECT business_id FROM business_discovery_profiles WHERE business_id=? FOR SHARE',[business.id]);
    const subject = check === 'businessLicense' ? {name:business.name} : check === 'ownerIdentity' ? {ownerId:actor.id} :
      (await runtimeGet<{subject:unknown}>(`SELECT ${locationSubject} subject FROM businesses b WHERE b.id=?`,[business.id]))?.subject;
    if (!subject) throw new ProducerVerificationError('Publish your business location before submitting evidence for it.',409);
    const existing = row?.private_checks ? await runtimeGet<{status:CheckRow['status'];subject_current:boolean;matches:boolean}>(`
      SELECT c.status,${checkSubjectCurrent} subject_current,(d.digest=? AND c.submitted_by=?) matches
      FROM ${privateCheckTables} JOIN producer_verification_documents d ON d.business_id=c.business_id AND d.check_kind=c.check_kind
      WHERE c.business_id=? AND c.check_kind=?`,[evidence.digest,actor.id,business.id,check]) : undefined;
    if (version !== (row?.version ?? 0)) {
      // Concurrent retry of the same attested photo has no side effects.
      if (row && existing?.matches && existing.subject_current && existing.status === 'submitted') {
        return ownerResult(row,true,checkReviews(await readCheckRows(business.id)));
      }
      return stale();
    }
    if (existing?.subject_current && ['submitted','recommended'].includes(existing.status)) return stale();
    if (!row || !row.private_checks) {
      const nextVersion = row ? row.version : 1;
      await runtimeRun(`INSERT INTO producer_verifications(business_id,business_name,owner_user_id,description,evidence_url,additional_url,
        status,version,updated_at,private_checks) VALUES(?,?,?,'','','','submitted',?,?,TRUE)
        ON CONFLICT(business_id) DO UPDATE SET business_name=excluded.business_name,owner_user_id=excluded.owner_user_id,
          description='',evidence_url='',additional_url='',owner_note='',private_checks=TRUE,assigned_user_id=NULL`,
      [business.id,business.name,actor.id,nextVersion,now]);
      row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR UPDATE OF v',[business.id]);
    }
    if (!row) return stale();
    await runtimeRun(`INSERT INTO producer_verification_checks(business_id,check_kind,status,submitted_by,subject)
      VALUES(?,?,'submitted',?,?::jsonb) ON CONFLICT(business_id,check_kind) DO UPDATE SET
      status='submitted',submitted_by=excluded.submitted_by,subject=excluded.subject,owner_note=''`,
    [business.id,check,actor.id,JSON.stringify(subject)]);
    await runtimeRun(`INSERT INTO producer_verification_documents(business_id,check_kind,mime_type,photo,digest) VALUES(?,?,?,?,?)
      ON CONFLICT(business_id,check_kind) DO UPDATE SET mime_type=excluded.mime_type,photo=excluded.photo,digest=excluded.digest`,
    [business.id,check,evidence.mimeType,evidence.photo,evidence.digest]);
    const checks = await readCheckRows(business.id);
    const result = version === 0 ? row : await updatePrivateCase(row,row.active_assignee,checks,now);
    await appendEvent(business.id,result.version,actor.id,'submit_check',result.active_assignee,'',now,null,check);
    return ownerResult(result,true,checkReviews(checks));
  });
}

async function reviewCheck(actor: SessionUser, row: CaseRow, input: {action:ProducerCheckAction;check:ProducerVerificationCheck;note:string}, manager: boolean) {
  if (!row.private_checks || Number(row.current_is_demo)) return stale();
  const {action,check,note} = input;
  if (!manager && row.active_assignee !== actor.id) return denied();
  if (check === 'location') await runtimeGet('SELECT business_id FROM business_discovery_profiles WHERE business_id=? FOR SHARE',[row.business_id]);
  const rows = await readCheckRows(row.business_id), selected = rows.find(current=>current.check_kind === check);
  if (!selected || !selected.subject_current && action !== 'revoke_check') return stale();
  const next = {recommend_check:'recommended',request_check_changes:'changes_requested',approve_check:'verified',revoke_check:'revoked'} as const;
  const allowed = {recommend_check:['submitted'],request_check_changes:['submitted','recommended'],approve_check:['submitted','recommended'],revoke_check:['verified']};
  if (!allowed[action].includes(selected.status)) return stale();
  await runtimeRun('UPDATE producer_verification_checks SET status=?,owner_note=? WHERE business_id=? AND check_kind=?',
    [next[action],action === 'request_check_changes' || action === 'revoke_check' ? note : '',row.business_id,check]);
  selected.status = next[action];
  const now = Date.now();
  const saved = await updatePrivateCase(row,row.active_assignee,rows,now);
  await appendEvent(row.business_id,saved.version,actor.id,action,saved.active_assignee,note,now,null,check);
}

export async function readProducerEvidence(actor: SessionUser, input: {businessId:unknown;check:unknown;version:unknown}) {
  const businessId = producerInteger(input.businessId), version = producerInteger(input.version), check = parseProducerVerificationCheck(input.check);
  return runtimeTransaction(async () => {
    const authority = await currentReviewer(actor,true);
    const row = await runtimeGet<CaseRow>(caseSelect+' WHERE v.business_id=? FOR SHARE OF v',[businessId]);
    if (!row || !row.private_checks || Number(row.current_is_demo) || (!authority.manager && row.active_assignee !== actor.id)) {
      throw new ProducerVerificationError('Verification evidence not found.',404);
    }
    if (row.version !== version) return stale();
    const document = await runtimeGet<{mime_type:string;photo:Buffer}>(`
      SELECT d.mime_type,d.photo FROM ${privateCheckTables}
      JOIN producer_verification_documents d ON d.business_id=c.business_id AND d.check_kind=c.check_kind
      WHERE c.business_id=? AND c.check_kind=? AND ${checkSubjectCurrent}`,[businessId,check]);
    if (!document) throw new ProducerVerificationError('Verification evidence not found.',404);
    return {mimeType:document.mime_type,photo:document.photo};
  });
}

export async function readVerifiedProducerChecksForBusinesses(businessIds: readonly number[]): Promise<Map<number,ProducerVerificationChecks>> {
  const result = new Map<number,ProducerVerificationChecks>();
  if (!businessIds.length) return result;
  const rows = await runtimeAll<{business_id:number;check_kind:ProducerVerificationCheck}>(`
    SELECT c.business_id,c.check_kind FROM ${privateCheckTables}
    WHERE c.status='verified' AND b.is_demo=0 AND b.status='active' AND ${checkSubjectCurrent}
      AND c.business_id IN (${businessIds.map(()=>'?').join(',')})`,businessIds);
  for (const row of rows) {
    const checks = result.get(row.business_id) ?? emptyProducerVerificationChecks();
    checks[row.check_kind] = true;
    result.set(row.business_id,checks);
  }
  return result;
}

export async function readVerifiedProducerChecks(businessId: number): Promise<ProducerVerificationChecks> {
  return (await readVerifiedProducerChecksForBusinesses([businessId])).get(businessId) ?? emptyProducerVerificationChecks();
}
