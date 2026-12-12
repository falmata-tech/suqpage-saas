import {ownerTaskGroups} from '@/lib/workspace-task-hierarchy';
import {OWNER_ACTIVITY_METRICS} from "@/lib/i18n/owner-activity-copy";
import Link from 'next/link';
import {redirect} from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import {requireUser} from '@/lib/auth';
import {runtimeBusinessById} from '@/lib/catalog-runtime';
import {ownerHome} from '@/lib/mobile/owner';
import {getUiText} from '@/lib/i18n/server';
import styles from './profile.module.css';
import {Store,Package,Inbox,Headphones,ArrowRight,Building2,Settings,ShieldCheck} from 'lucide-react';
import {storefrontAccentVariables} from '@/lib/storefront-accent';

export const dynamic='force-dynamic';
export default async function ProfilePage({searchParams}:{searchParams:Promise<{saved?:string}>}) {
  const actor=await requireUser();
  if(actor.access_role!=='client'||!actor.business_id)redirect('/dashboard');
  const [home,business,t,query]=await Promise.all([ownerHome({...actor,business_id:actor.business_id}),runtimeBusinessById(actor.business_id),getUiText(),searchParams]);
  const activity=home.activity;
  return <DashboardShell user={actor} business={business||null}>
    <div className="dashboard-head"><h1>{t('Account')}</h1></div>
    {query.saved && <p className="notice" role="status">{t('Changes saved.')}</p>}
    <section className={styles.identity} style={storefrontAccentVariables(home.shop.accentColor)} aria-label={home.shop.name}>
      <div className={styles.logo}>{home.shop.logo?<img src={home.shop.logo} alt=""/>:<Store aria-hidden="true"/>}</div>
      <div className={styles.brand}><h2>{home.shop.name}</h2><p>@{home.shop.handle}</p><span className={styles.status}>{t(home.shop.status==='active'?'Your showroom is live':home.shop.status==='suspended'?'Suspended':'Private until you publish')}</span></div>
    </section>
    {activity && <dl className={styles.metrics}>{OWNER_ACTIVITY_METRICS.map(({field,label})=><div key={field}><dt>{t(label)}</dt><dd>{activity[field]}</dd></div>)}</dl>}
    {ownerTaskGroups.map(group=><section key={group.label} className={styles.taskGroup} aria-label={t(group.label)}>
      <h2>{t(group.label)}</h2>
      <div className={styles.management}>{group.items.map(item=>{
        const Icon=item.section==='products'?Package:item.section==='inquiries'?Inbox:item.section==='business'?Building2:item.section==='producer-verification'?ShieldCheck:item.section==='settings'?Settings:item.section==='support'?Headphones:Store;
        return <Link href={item.href} key={item.href}><Icon aria-hidden="true"/><span><strong>{t(item.label)}</strong><small>{t(item.description)}</small></span><ArrowRight aria-hidden="true"/></Link>;
      })}</div>
    </section>)}
  </DashboardShell>;
}
