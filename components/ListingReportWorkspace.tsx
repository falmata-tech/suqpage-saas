import {getLocale} from "next-intl/server";
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import {requireUser} from '@/lib/auth';
import {listingReportReference} from '@/lib/catalog-safety';
import {canReviewListings,type ListingReport} from '@/lib/listing-reports';
import {listingReportPort} from '@/lib/listing-reports-postgres';
import {getUiText} from '@/lib/i18n/server';
import CollectionToolbar from '@/components/CollectionToolbar';
import DashboardShell from '@/components/DashboardShell';
import PaginationNav from '@/components/PaginationNav';
import SupportThreadRefresh from '@/components/SupportThreadRefresh';
import {reviewReportAction} from '@/app/dashboard/reports/actions';
import {listingReportFilters,reportListView,reportListHref,reportDetailHref,type ReportListView,reportRelatedParams} from '@/lib/listing-report-navigation';
import styles from './ListingReportWorkspace.module.css';

type Query=Record<string,string|undefined>;
function statusLabel(report:ListingReport){return report.status==='resolved'?'Resolved':report.status==='dismissed'?'Dismissed':report.escalatedAt!==null?'Needs administrator':report.status==='review'?'In review':'Open';}
function Origin({view}:{view:ReportListView}){return <>{Object.entries(view).map(([key,value])=><input key={key} type="hidden" name={'nav_'+key} value={value}/>)}</>;}
export default async function ListingReportWorkspace({query,id}:{query:Query;id?:string}) {
  const actor=await requireUser();if(!canReviewListings(actor))redirect('/dashboard');
  const t=await getUiText(),locale=await getLocale(),admin=actor.access_role==='platform_admin',manager=admin||actor.access_role==='operations_manager';
  const view=reportListView(id?{status:query.nav_status,q:query.nav_q,page:query.nav_page}:query);
  const reports=await listingReportPort.list(actor,id?{report:id}:view),report=id?reports.items[0]:undefined;
  if(id&&!report)notFound();
  const [agents,administrators]=report?await Promise.all([manager?listingReportPort.assignees(actor):[],listingReportPort.administrators(actor)]):[[],[]];
  const error=typeof query.error==='string'?query.error.slice(0,240):'';
  return <DashboardShell user={actor} business={null}>
    <SupportThreadRefresh active={!report}/>
    {report&&<nav className="navigation-trail" aria-label={t('Breadcrumb')}><Link className="task-parent-link" href={reportListHref(view)}>← {t('Back to listing reports')}</Link></nav>}
    <div className="dashboard-head"><div><h1>{t(report?'Report details':'Listing reports')}</h1>{report&&<span className={styles.reference}>{listingReportReference(report.receipt)}</span>}</div></div>
    {error&&<p role="alert" className="error">{t(error)}</p>}
    {query.saved==='1'&&<p role="status" className="notice">{t('Report updated.')}</p>}
    {!report?<>
      <CollectionToolbar action="/dashboard/reports" search={view.q??''} placeholder={t('Report reference')} activeFilters={Boolean(view.q||view.status)}>
        <label className="collection-filter"><span>{t('Request status')}</span><select name="status" defaultValue={view.status??'active'}>{listingReportFilters.map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label>
      </CollectionToolbar>
      {!reports.items.length?<div className="empty-state">{t('No reports in this view.')}</div>:<section className={styles.queue} aria-label={t('Listing reports')}>
        {reports.items.map(item=><article key={item.id} className={styles.row}>
          <div className={styles.rowTop}><span className={styles.reference}>{listingReportReference(item.receipt)}</span><time dateTime={new Date(item.createdAt).toISOString()}>{new Date(item.createdAt).toLocaleDateString(locale,{timeZone:'UTC'})}</time></div>
          <h2>{item.productName||item.businessName}</h2><p>{item.businessName} · {t(item.reason)}</p>
          <div className={styles.rowBottom}><span className={styles.status}>{t(statusLabel(item))}</span><Link href={reportDetailHref(item.id,{...view,page:String(reports.page)})} className={styles.open}>{t('View details')} <span aria-hidden="true">→</span></Link></div>
        </article>)}
      </section>}
      <PaginationNav result={reports} pathname="/dashboard/reports" params={{status:view.status,q:view.q}}/>
    </>:<div className={styles.record}>
      <section className={`panel ${styles.summary}`}><span className={styles.status}>{t(statusLabel(report))}</span><h2>{report.productName||report.businessName}</h2><p><Link href={'/@'+report.handle}>{report.businessName}</Link> · {t(report.reason)}</p>
        <time dateTime={new Date(report.createdAt).toISOString()}>{new Date(report.createdAt).toLocaleDateString(locale,{timeZone:'UTC'})}</time>
        {report.details&&<p className={styles.description}>{report.details}</p>}
        <dl><div><dt>{t('Assigned to')}</dt><dd>{report.escalatedAt!==null?report.administratorName??t('Platform administrator'):report.assignedName??t('Unassigned')}</dd></div></dl>
        {admin&&report.businessId&&<Link className={styles.open} href={(report.productId?`/dashboard/products/${report.productId}`:'/dashboard/access')+'?'+new URLSearchParams({business:String(report.businessId),report:String(report.id),...reportRelatedParams(view)})}>{t(report.productId?'Manage product':'Manage business')} <span aria-hidden="true">→</span></Link>}
      </section>
      <aside className={styles.management} aria-label={t('Manage')}>
        {(()=>{const active=report.status==='open'||report.status==='review',escalated=report.escalatedAt!==null,own=report.assignedUserId===actor.id,canAct=active&&(!escalated||admin);
          const fields=<><input type="hidden" name="id" value={report.id}/><input type="hidden" name="version" value={report.version}/><Origin view={view}/></>;
          return <>
            {canAct&&(manager||own)&&<section className={`panel ${styles.task}`}><h2>{t('Decision')}</h2>
              {(manager||own)&&<form className="form-grid" action={reviewReportAction}>{fields}<div className="field full"><label htmlFor="report-decision">{t('Decision')}</label><select id="report-decision" name="action" required defaultValue=""><option value="" disabled>{t('Choose a decision')}</option><option value="resolve">{t('Mark resolved')}</option><option value="dismiss">{t('Dismiss report')}</option></select></div><div className="field full"><button className="btn brand">{t('Save changes')}</button></div></form>}
            </section>}
            {canAct&&!escalated&&(!report.assignedUserId||manager)&&<details className={`panel ${styles.task}`} open={!manager&&!report.assignedUserId}><summary>{t('Assignment')}</summary>
              {!report.assignedUserId&&<form action={reviewReportAction}>{fields}<button className="btn secondary" name="action" value="claim">{t('Claim report')}</button></form>}
              {manager&&<form className="form-grid" action={reviewReportAction}>{fields}<div className="field full"><label htmlFor="report-assignee">{t('Assign to')}</label><select id="report-assignee" name="assignedUserId" defaultValue={report.assignedUserId??''}><option value="">{t('Choose a support agent')}</option>{agents.map(agent=><option key={agent.id} value={agent.id}>{agent.name}</option>)}</select></div><div className="field full"><button className="btn secondary" name="action" value="assign">{t('Assign')}</button></div></form>}
            </details>}
            {canAct&&(manager||own)&&administrators.length>0&&<details className={`panel ${styles.task}`}><summary>{t('Platform administrator')}</summary><form className="form-grid" action={reviewReportAction}>{fields}<div className="field full"><label htmlFor="report-administrator">{t('Platform administrator')}</label><select id="report-administrator" name="administratorId" required defaultValue={report.administratorId??''}><option value="">{t('Choose a platform administrator')}</option>{administrators.map(person=><option key={person.id} value={person.id}>{person.name}</option>)}</select></div><div className="field full"><button className="btn secondary" name="action" value="escalate">{t(escalated?'Update administrator':'Request removal review')}</button></div></form></details>}
          </>;
        })()}
      </aside>
    </div>}
  </DashboardShell>;
}
