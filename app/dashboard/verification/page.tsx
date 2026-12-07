import Link from 'next/link';
import { redirect } from 'next/navigation';
import CollectionToolbar from '@/components/CollectionToolbar';
import DashboardShell from '@/components/DashboardShell';
import PaginationNav from '@/components/PaginationNav';
import { requireUser } from '@/lib/auth';
import type { UiText } from '@/lib/i18n/core';
import { getLocale } from 'next-intl/server';
import { getUiText } from '@/lib/i18n/server';
import styles from '@/components/ProducerVerification.module.css';
import { activeProducerCases, canReviewProducers, producerStatusLabel, ProducerVerificationError } from '@/lib/producer-verification';
import { browseProducerVerifications } from '@/lib/producer-verification-postgres';
import { privateProducerCheckLabel, privateProducerChecks } from '@/lib/producer-verification-presentation';
import { reviewProducerCase } from './actions';

const path = '/dashboard/verification';
const filters = [['active','Active'],['recommended','Waiting for administrator approval'],
  ['needs_changes','Changes requested'],['verified','Verified producer'],['revoked','Verification revoked'],['all','All']] as const;
const eventLabels = {submit:'Submitted for review',claim:'Claimed for review',assign:'Assigned',request_changes:'Changes requested',
  recommend:'Recommended for approval',approve:'Approved',revoke:'Verification revoked',submit_check:'Submitted for review',
  recommend_check:'Recommended for approval',request_check_changes:'Changes requested',approve_check:'Approved',revoke_check:'Verification revoked'} as const;
type Queue = Awaited<ReturnType<typeof browseProducerVerifications>>;
type Filters = {status?: string; q?: string; page?: string};

function queryString(input: Filters, caseId?: number) {
  const query = new URLSearchParams();
  for (const [key,value] of Object.entries(input)) if (value) query.set(key,value);
  if (caseId) query.set('case',String(caseId));
  return query.size ? '?'+query.toString() : '';
}

function ReviewDetail({ item, queue, filters, t, locale }: {item: NonNullable<Queue['selected']>; queue: Queue; filters: Filters; t: UiText; locale: string}) {
  const format = new Intl.DateTimeFormat(locale,{dateStyle:'medium',timeStyle:'short'});
  const {admin,manager} = queue.authority;
  const active = activeProducerCases.some(status => status === item.status);
  const common = <><input name="businessId" type="hidden" value={item.businessId}/>
    <input name="version" type="hidden" value={item.version}/>
    {Object.entries(filters).filter(([,value])=>value).map(([name,value])=><input key={name} name={name} type="hidden" value={value}/>)}</>;
  const canReview = active && (manager || item.ownsReview && item.status === 'in_review');
  const canReadDocuments = manager || item.ownsReview;
  const checkWork = item.checks && Object.values(item.checks).some(check => check.status === 'submitted' || check.status === 'recommended');
  return <>
    <section className="panel">
      <h2>{item.businessName}</h2>
      <p>{t(producerStatusLabel(item.status))} · {item.assignedName ?? t('Unassigned')}</p>
      {item.submittedName !== item.businessName && <p className="notice">{t('The business name changed. Request new evidence before approval.')}</p>}
      {item.evidence ? <>
        <h3>{t('Production evidence')}</h3><p style={{overflowWrap:'anywhere',whiteSpace:'pre-wrap'}}>{item.evidence.description}</p>
        <ul>{[item.evidence.evidenceUrl,item.evidence.additionalUrl].filter(Boolean).map((url,index)=>
          <li key={url}><a href={url} target="_blank" rel="noopener noreferrer" style={{overflowWrap:'anywhere'}}>{t(index===0?'Public evidence link':'Second public link (optional)')} · {new URL(url).hostname}</a></li>)}</ul>
      </> : null}
      {(active || checkWork) && !manager && !item.assignedUserId && item.status !== 'recommended' && <form action={reviewProducerCase}>
        {common}<button className="btn brand" name="action" value="claim">{t('Claim for review')}</button>
      </form>}
      {(active || checkWork) && manager && queue.reviewers.length>0 && <form action={reviewProducerCase} className={styles.form}>
        {common}<label>{t('Assign to')}<select name="assignedUserId" required defaultValue={item.assignedUserId ?? ''}>
          <option value="">{t('Choose an eligible support reviewer.')}</option>
          {queue.reviewers.map(reviewer=><option key={reviewer.id} value={reviewer.id}>{reviewer.name}</option>)}
        </select></label><div><button className="small-btn" name="action" value="assign">{t('Assign')}</button></div>
      </form>}
      {item.evidence?.evidenceUrl && canReview && item.status !== 'recommended' && <form action={reviewProducerCase}>
        {common}<button className="small-btn" name="action" value="recommend">{t('Recommend approval')}</button>
      </form>}
      {item.evidence?.evidenceUrl && (canReview || (admin && item.status==='verified')) && <form action={reviewProducerCase} className={styles.form}>
        {common}<label>{t('Decision reason')}<textarea name="note" rows={3} required minLength={5} maxLength={1000}/></label>
        <div className="toolbar">
          {canReview && <button className="small-btn" name="action" value="request_changes">{t('Request changes')}</button>}
          {canReview && admin && item.submittedName === item.businessName && <button className="btn brand" name="action" value="approve">{t('Approve verification')}</button>}
          {admin && item.status==='verified' && <button className="small-btn" name="action" value="revoke">{t('Revoke verification')}</button>}
        </div>
      </form>}
    </section>
    {item.privateChecks && <section className="panel">
      <h2>{t('Private verification documents')}</h2>
      <div className={styles.checks}>
        {privateProducerChecks.map(({key,label}) => {
          const check = item.checks?.[key];
          const status = check?.status ?? 'not_started';
          const reviewable = canReadDocuments && check?.hasEvidence && (status === 'submitted' || status === 'recommended');
          return <section className={styles.check} key={key}>
            <h3>{t(label)}</h3>
            <p>{t(privateProducerCheckLabel(status))}</p>
            {check?.ownerNote && <p>{check.ownerNote}</p>}
            {canReadDocuments && check?.hasEvidence && <p><a className="small-btn" href={`/api/producer-verification/evidence/${item.businessId}/${key}?version=${item.version}`}>{t('Download evidence')}</a></p>}
            {reviewable && status === 'submitted' && <form action={reviewProducerCase}>
              {common}<input name="check" type="hidden" value={key}/>
              <button className="small-btn" name="action" value="recommend_check">{t('Recommend approval')}</button>
            </form>}
            {(reviewable || admin && status === 'verified') && <form action={reviewProducerCase} className={styles.form}>
              {common}<input name="check" type="hidden" value={key}/>
              <label>{t('Decision reason')}<textarea name="note" rows={3} required minLength={5} maxLength={1000}/></label>
              <div className="toolbar">
                {reviewable && <button className="small-btn" name="action" value="request_check_changes">{t('Request changes')}</button>}
                {reviewable && admin && <button className="btn brand" name="action" value="approve_check">{t('Approve verification')}</button>}
                {admin && status === 'verified' && <button className="small-btn" name="action" value="revoke_check">{t('Revoke verification')}</button>}
              </div>
            </form>}
          </section>;
        })}
      </div>
    </section>}
    {queue.history.length>0 && <section className="panel">
      <h2>{t('Verification history')}</h2>
      <ul className={styles.history}>{queue.history.map(event=><li key={event.version}>
        <strong>
          {event.check_kind && <>{t(privateProducerChecks.find(check => check.key === event.check_kind)!.label)} · </>}
          {t(eventLabels[event.action])}{event.actor_name && <> · {event.actor_name}</>}
        </strong>
        <time dateTime={new Date(Number(event.created_at)).toISOString()}>{format.format(Number(event.created_at))}</time>
        {event.note && <p style={{overflowWrap:'anywhere',whiteSpace:'pre-wrap'}}>{event.note}</p>}
      </li>)}</ul>
    </section>}
  </>;
}

export default async function ProducerReviewPage({searchParams}: {searchParams: Promise<Filters & {case?: string; error?: string; saved?:string}>}) {
  const actor = await requireUser();
  if (!canReviewProducers(actor)) redirect('/dashboard');
  const q = await searchParams;
  const id = typeof q.case === 'string' && /^\d{1,16}$/.test(q.case) && Number.isSafeInteger(Number(q.case)) ? Number(q.case) : undefined;
  const [t,locale] = await Promise.all([getUiText(),getLocale()]);
  let queue: Awaited<ReturnType<typeof browseProducerVerifications>>;
  try { queue = await browseProducerVerifications(actor,{...q,businessId:id}); }
  catch (error) {
    if (!(error instanceof ProducerVerificationError) || error.status !== 403) throw error;
    return <DashboardShell user={actor} business={null}>
      <div className="dashboard-head"><h1>{t('Producer verification')}</h1></div>
      <section className="panel">
        <p>{t('Verification review is unavailable for this account. Ask an administrator to review your staff access.')}</p>
        <Link className="small-btn" href="/dashboard/support">{t('Back to support inbox')}</Link>
      </section>
    </DashboardShell>;
  }
  const filters = {status:queue.status,q:q.q,page:q.page};
  return <DashboardShell user={actor} business={null}>
    <div className="dashboard-head"><h1>{t('Producer verification')}</h1></div>
    {q.error && <p role="alert" className="error">{t(q.error)}</p>}
    {q.saved && <p role="status" className="notice">{t('Verification updated.')}</p>}
    {id ? <>
      <Link className="small-btn" href={path+queryString(filters)}>{t('Back to verification queue')}</Link>
      {queue.selected ? <ReviewDetail item={queue.selected} queue={queue} filters={filters} t={t} locale={locale}/> : <p>{t('Verification case not found.')}</p>}
    </> : <>
      <nav className="toolbar" aria-label={t('Request status')}>{filtersList(queue.status,q.q,t)}</nav>
      <CollectionToolbar action={path} search={q.q ?? ''} placeholder={t('Business name or handle')}
        hidden={{status:queue.status==='active' ? undefined : queue.status}}/>
      {queue.page.items.length ? <ul className="panel">{queue.page.items.map(item=><li key={item.businessId}>
        <Link href={path+queryString(filters,item.businessId)}>{item.businessName}</Link>
        <p>{t(producerStatusLabel(item.status))} · {item.assignedName ?? t('Unassigned')}</p>
      </li>)}</ul> : <p>{t('No producer verification cases found.')}</p>}
      <PaginationNav result={queue.page} pathname={path} params={{status:queue.status,q:q.q}}/>
    </>}
  </DashboardShell>;
}

function filtersList(status: string, q: string | undefined, t: UiText) {
  return filters.map(([value,label])=><Link key={value} className="small-btn" aria-current={value===status?'page':undefined}
    href={path+queryString({status:value,q})}>{t(label)}</Link>);
}
