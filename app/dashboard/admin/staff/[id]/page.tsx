import {getLocale} from "next-intl/server";
import Link from 'next/link';
import {notFound,redirect} from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import {requireUser} from '@/lib/auth';
import {hasCapability} from '@/lib/capabilities';
import {getStaffAccount,getStaffBusinessGrant,StaffOperationError} from '@/lib/staff-operations';
import FocusedEditForm from '@/components/FocusedEditForm';
import {offboardStaffAccountAction} from '@/app/staff-actions';
import {getUiText} from '@/lib/i18n/server';

export const dynamic='force-dynamic';

export default async function StaffAccountPage({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{saved?:string; edit?:string}>}){
  const actor=await requireUser();
  if(!hasCapability(actor,'platform:admin'))redirect('/dashboard');
  const id=Number((await params).id);
  if(!Number.isSafeInteger(id)||id<1)notFound();
  let account,grant;
  try{[account,grant]=await Promise.all([getStaffAccount(actor,id),getStaffBusinessGrant(actor,id)]);}
  catch(error){if(error instanceof StaffOperationError&&error.status===404)notFound();throw error;}
  const t=await getUiText(),locale=await getLocale(),query=await searchParams;
  const role=account.access_role==='operations_manager'?'Operations manager':account.queue_scope==='transport'?'Paused':account.queue_scope==='support'?'Support agent':'Team member';
  const returnHref = `/dashboard/admin/staff/${id}`;
  return <DashboardShell user={actor} business={null}>
    <nav className="workspace-breadcrumbs" aria-label={t('Breadcrumb')}><Link href="/dashboard/admin/staff">{t('Staff')}</Link><span aria-hidden="true">/</span><strong aria-current="page">{account.name}</strong></nav>
    <div className="dashboard-head"><div><h1>{account.name}</h1><p>{account.email}</p></div><Link className="small-btn" href="/dashboard/admin/staff">{t('Back to staff')}</Link></div>
    {query.saved==='offboarded'?<p className="notice" role="status">{t('Staff sign-in disabled. Open work has been handed off.')}</p>:null}
    {query.saved==='businesses'?<p className="notice" role="status">{t('Business management access updated.')}</p>:null}
    <section className="panel"><div className="dashboard-section-head"><div><h2>{t('Manage businesses')}</h2>{grant.enabled&&<p>{t('This staff member can manage every business page.')}</p>}</div></div>
      <div className="inline-actions" style={{alignItems:'center',marginTop:12}}>
        <span className={`badge ${grant.enabled?'active':'draft'}`}>{t(grant.enabled?'Business management is on':'Business management is off')}</span>
        {!account.staff_disabled_at&&<Link className="small-btn" href={`${returnHref}/manage-businesses`}>{t('Edit business access')}</Link>}
      </div>
    </section>
    <section className="panel"><div className="dashboard-section-head"><div><h2>{t('Workload & availability')}</h2><p>{t(role)}</p></div>{!account.staff_disabled_at&&<Link className="small-btn" href={`/dashboard/support/agents?q=${encodeURIComponent(account.email)}&edit=${id}&back_origin=staff`}>{t('Manage')}</Link>}</div></section>
    <section className="panel">
      <div className="dashboard-section-head"><h2>{t('Account access')}</h2></div>
      {account.staff_disabled_at ? <>
        <p className="badge draft">{t('Sign-in disabled')}</p>
        <p>{account.disabled_by_name && <>{account.disabled_by_name} · </>}
          <time dateTime={new Date(Number(account.staff_disabled_at)).toISOString()}>{new Date(Number(account.staff_disabled_at)).toLocaleDateString(locale,{timeZone:'UTC'})}</time>
        </p>
      </> : query.edit === 'offboard' ?
        <FocusedEditForm action={offboardStaffAccountAction} cancelHref={returnHref} submitLabel="Disable staff sign-in">
          <input type="hidden" name="userId" value={id}/>
          <label className="field full check-field"><input type="checkbox" name="confirmOffboard" value="1" required/>
            <span>{t('Disable sign-in and return this staff member’s open cases to the queue.')}</span>
          </label>
        </FocusedEditForm> : <Link className="small-btn" href={returnHref+'?edit=offboard'}>{t('Disable staff sign-in')}</Link>}
    </section>
  </DashboardShell>;
}
