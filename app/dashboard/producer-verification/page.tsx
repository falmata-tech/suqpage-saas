import { redirect } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { requireUser } from '@/lib/auth';
import { getUiText } from '@/lib/i18n/server';
import { readOwnerProducerVerification } from '@/lib/producer-verification-postgres';
import EvidenceForm from './evidence-form';

export default async function OwnerProducerPage() {
  const actor = await requireUser();
  if (actor.access_role !== 'client' || !actor.business_id) redirect('/dashboard');
  const [t,verification] = await Promise.all([getUiText(),readOwnerProducerVerification(actor)]);
  return <DashboardShell user={actor} business={null}>
    <div className="dashboard-head"><h1>{t('Producer verification')}</h1></div>
    <section className="panel"><EvidenceForm verification={verification}/></section>
  </DashboardShell>;
}
