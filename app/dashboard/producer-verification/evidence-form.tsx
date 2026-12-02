'use client';

import { useActionState, useState } from 'react';
import type { OwnerProducerVerification } from '@africmade/contracts';
import Link from 'next/link';
import { useUiText } from '@/lib/i18n/ui';
import { producerCanSubmit, producerStatusLabel } from '@/lib/producer-verification';
import { submitProducerEvidence } from './actions';
import styles from '@/components/ProducerVerification.module.css';

export default function EvidenceForm({ verification }: {verification: OwnerProducerVerification}) {
  const t = useUiText();
  const [response, submit, pending] = useActionState(submitProducerEvidence,{});
  const [description,setDescription] = useState(verification.description);
  const [evidenceUrl,setEvidenceUrl] = useState(verification.evidenceUrl);
  const [additionalUrl,setAdditionalUrl] = useState(verification.additionalUrl);
  const current = response.saved ?? verification;
  if (!current.available) return <p>{t('Producer verification is available for real businesses.')}</p>;
  return <>
    <p role={response.saved ? 'status' : undefined} className={current.status === 'verified' ? 'notice' : undefined}>{t(producerStatusLabel(current.status))}</p>
    {current.ownerNote && <div className="notice"><strong>{t('Review feedback')}</strong><p>{current.ownerNote}</p></div>}
    {producerCanSubmit(current.status) && <form action={submit} className={styles.form}>
      <input type="hidden" name="version" value={current.version}/>
      <p>{t('Share public links that show your business making its products. Leave out private documents and passwords.')}</p>
      <label>{t('What do you produce?')}<textarea name="description" rows={5} required minLength={20} maxLength={1500} value={description} onChange={event=>setDescription(event.target.value)}/></label>
      <label>{t('Public evidence link')}<input name="evidenceUrl" type="url" autoComplete="off" required maxLength={500} value={evidenceUrl} onChange={event=>setEvidenceUrl(event.target.value)}/></label>
      <label>{t('Second public link (optional)')}<input name="additionalUrl" type="url" autoComplete="off" maxLength={500} value={additionalUrl} onChange={event=>setAdditionalUrl(event.target.value)}/></label>
      {response.error && <p role="alert" className="error">{t(response.error)}</p>}
      <div className="toolbar">
        <button className="btn brand" disabled={pending}>{t(pending ? 'Submitting…' : 'Submit for verification')}</button>
        <Link className="small-btn" href="/dashboard/profile">{t('Cancel')}</Link>
      </div>
    </form>}
  </>;
}
