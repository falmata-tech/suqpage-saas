import Link from 'next/link';
import {redirect} from 'next/navigation';
import {requireUser} from '@/lib/auth';
import {listingReportReference} from '@/lib/catalog-safety';
import {canReviewListings} from '@/lib/listing-reports';
import {listingReportPort} from '@/lib/listing-reports-postgres';
import {getUiText} from '@/lib/i18n/server';
import CollectionToolbar from '@/components/CollectionToolbar';
import DashboardShell from '@/components/DashboardShell';
import PaginationNav from '@/components/PaginationNav';
import SupportThreadRefresh from '@/components/SupportThreadRefresh';
import {reviewReportAction} from './actions';

export const dynamic='force-dynamic';

const filters = [
  ['active','Active'], ['unassigned','Unassigned'], ['needs_admin','Needs administrator'],
  ['resolved','Resolved'], ['dismissed','Dismissed'],
] as const;

export default async function Reports({searchParams}:{searchParams:Promise<{
  status?:string; page?:string; q?:string; report?:string; error?:string; saved?:string;
}>}) {
  const actor = await requireUser();
  if (!canReviewListings(actor)) redirect('/dashboard');
  const query = await searchParams, t = await getUiText();
  const admin = actor.access_role === 'platform_admin';
  const manager = admin || actor.access_role === 'operations_manager';
  const [reports,agents,administrators] = await Promise.all([
    listingReportPort.list(actor,query),
    manager ? listingReportPort.assignees(actor) : [],
    listingReportPort.administrators(actor),
  ]);
  const path = '/dashboard/reports';
  const browsing = !query.report && !query.q;
  const status = filters.find(([value])=>value === query.status)?.[0] ?? 'active';
  return <DashboardShell user={actor} business={null}>
    <SupportThreadRefresh active/>
    <div className="dashboard-head"><h1>{t('Listing reports')}</h1></div>
    {query.report && <Link className="small-btn" href={path}>{t('Back to listing reports')}</Link>}
    <nav className="toolbar" aria-label={t('Request status')}>
      {filters.map(([value,label])=><Link key={value} className="small-btn"
        aria-current={browsing && value === status ? 'page' : undefined} href={path+'?status='+value}>{t(label)}</Link>)}
    </nav>
    <CollectionToolbar action={path} search={query.q ?? ''} placeholder={t('Report reference')}/>
    {query.error && <p role="alert" className="error">{t(query.error)}</p>}
    {query.saved && <p role="status" className="notice">{t('Report updated.')}</p>}
    {!reports.items.length && <div className="empty-state">{t('No reports in this view.')}</div>}
    {reports.items.map(report => {
      const active = report.status === 'open' || report.status === 'review';
      const escalated = report.escalatedAt !== null;
      const own = report.assignedUserId === actor.id;
      const canAct = active && (!escalated || admin);
      const reference = listingReportReference(report.receipt);
      const manageHref = report.productId
        ? `/dashboard/products/${report.productId}?business=${report.businessId}&report=${report.id}`
        : `/dashboard/access?business=${report.businessId}&report=${report.id}`;
      return <section key={report.id} className="panel" style={{marginTop:16,overflowWrap:'anywhere'}}>
        <div className="record-head">
          <Link href={path+'?report='+report.id}>{reference}</Link>
          <time dateTime={new Date(report.createdAt).toISOString()}>{new Date(report.createdAt).toLocaleDateString('en-GB',{timeZone:'UTC'})}</time>
        </div>
        <h2>{report.productName || report.businessName}</h2>
        <p><Link href={'/@'+report.handle}>{report.businessName}</Link> · {t(report.reason)}</p>
        {report.details && <p style={{whiteSpace:'pre-wrap'}}>{report.details}</p>}
        <p>{t(report.status === 'resolved' ? 'Resolved' : report.status === 'dismissed' ? 'Dismissed' : escalated ? 'Needs administrator' : report.status === 'review' ? 'In review' : 'Open')}
          {' · '}{escalated
            ? report.administratorName ? t('Assigned to {value1}',{value1:report.administratorName}) : t('Platform administrator')
            : report.assignedName ? t('Assigned to {value1}',{value1:report.assignedName}) : t('Unassigned')}</p>
        {admin && report.businessId && <Link className="small-btn" href={manageHref}>{t(report.productId ? 'Manage product' : 'Manage business')}</Link>}
        {canAct && <form action={reviewReportAction} className="toolbar" style={{marginTop:12,flexWrap:'wrap'}}>
          <input type="hidden" name="id" value={report.id}/>
          <input type="hidden" name="version" value={report.version}/>
          {!escalated && !report.assignedUserId && <button className="small-btn" name="action" value="claim">{t('Claim report')}</button>}
          {!escalated && manager && <>
            <label htmlFor={'assign-'+report.id}>{t('Assign to')}</label>
            <select name="assignedUserId" id={'assign-'+report.id} defaultValue={report.assignedUserId ?? ''}>
              <option value="">{t('Choose a support agent')}</option>
              {agents.map(agent=><option value={agent.id} key={agent.id}>{agent.name}</option>)}
            </select>
            <button className="small-btn" name="action" value="assign">{t('Assign')}</button>
          </>}
          {(manager || own) && <>
            <button className="small-btn" name="action" value="resolve">{t('Mark resolved')}</button>
            <button className="small-btn" name="action" value="dismiss">{t('Dismiss report')}</button>
          </>}
        </form>}
        {canAct && (manager || own) && administrators.length > 0 && <form action={reviewReportAction} className="toolbar" style={{marginTop:12,flexWrap:'wrap'}}>
          <input type="hidden" name="id" value={report.id}/>
          <input type="hidden" name="version" value={report.version}/>
          <label htmlFor={'administrator-'+report.id}>{t('Platform administrator')}</label>
          <select name="administratorId" id={'administrator-'+report.id} required defaultValue={report.administratorId ?? ''}>
            <option value="">{t('Choose a platform administrator')}</option>
            {administrators.map(administrator=><option value={administrator.id} key={administrator.id}>{administrator.name}</option>)}
          </select>
          <button className="small-btn" name="action" value="escalate">{t(escalated ? 'Update administrator' : 'Request removal review')}</button>
        </form>}
      </section>;
    })}
    {!query.report && <PaginationNav result={reports} pathname={path} params={{status,q:query.q}}/>}
  </DashboardShell>;
}
