'use client';

import { useActionState, useState, type FormEvent } from 'react';
import type { OwnerProducerVerification } from '@africmade/contracts';
import Link from 'next/link';
import { useUiText } from '@/lib/i18n/ui';
import { producerCanSubmit, producerStatusLabel } from '@/lib/producer-verification';
import { acceptsPrivateProducerEvidence, privateProducerCheckLabel, privateProducerChecks, privateProducerFileGuidance } from '@/lib/producer-verification-presentation';
import { submitProducerEvidence } from './actions';
import styles from '@/components/ProducerVerification.module.css';

export default function EvidenceForm({ verification }: {verification: OwnerProducerVerification}) {
  const t = useUiText();
  const [response, submit, pending] = useActionState(submitProducerEvidence,{});
  const [description,setDescription] = useState(verification.description);
  const [evidenceUrl,setEvidenceUrl] = useState(verification.evidenceUrl);
  const [additionalUrl,setAdditionalUrl] = useState(verification.additionalUrl);
  const [uploaded, setUploaded] = useState<OwnerProducerVerification>();
  const [uploading, setUploading] = useState('');
  const [uploadNotice, setUploadNotice] = useState<{message:string; error?:boolean}>();
  const saved = response.saved && response.saved.version >= verification.version ? response.saved : verification;
  const current = uploaded && uploaded.version >= saved.version ? uploaded : saved;
  if (!current.available) return <p>{t('Producer verification is available for real businesses.')}</p>;

  async function upload(event: FormEvent<HTMLFormElement>, check: string) {
    event.preventDefault();
    if (uploading || pending) return;
    const form = event.currentTarget;
    setUploading(check);
    setUploadNotice(undefined);
    try {
      const result = await fetch('/api/producer-verification/evidence', {method:'POST', body:new FormData(form)});
      const payload = await result.json();
      if (!result.ok) throw new Error(payload.error || 'Producer verification could not be saved.');
      setUploaded(payload);
      form.reset();
      setUploadNotice({message:'Verification evidence was added.'});
    } catch (error) {
      setUploadNotice({message:error instanceof Error ? error.message : 'Producer verification could not be saved.',error:true});
    } finally { setUploading(''); }
  }

  return <>
    <section className="panel">
      <h2>{t('Private verification documents')}</h2>
      <p>{t('Verification documents stay private. Your showroom shows only the status of each check.')}</p>
      {uploadNotice && <p role={uploadNotice.error ? 'alert' : 'status'}>{t(uploadNotice.message)}</p>}
      <div className={styles.checks}>
        {privateProducerChecks.map(item => {
          const check = current.checks?.[item.key];
          const status = check?.status ?? 'not_started';
          return <section className={styles.check} key={item.key}>
            <h3>{t(item.label)}</h3>
            <p>{t(privateProducerCheckLabel(status))}</p>
            {check?.ownerNote && <p>{check.ownerNote}</p>}
            {acceptsPrivateProducerEvidence(status) &&
              <form className={styles.form} onSubmit={event => void upload(event,item.key)}>
                <input type="hidden" name="version" value={current.version}/>
                <input type="hidden" name="check" value={item.key}/>
                <label>{t(item.evidenceLabel)}<input type="file" name="document" accept="image/jpeg,image/png,image/webp" required disabled={Boolean(uploading) || pending}/></label>
                <small>{t(privateProducerFileGuidance)}</small>
                <div><button type="submit" className="small-btn" disabled={Boolean(uploading) || pending}>{t(uploading === item.key ? 'Submitting…' : check?.hasEvidence ? 'Replace evidence' : 'Upload evidence')}</button></div>
              </form>}
          </section>;
        })}
      </div>
    </section>
    <h2>{t('Production evidence')}</h2>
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
        <button className="btn brand" disabled={pending || Boolean(uploading)}>{t(pending ? 'Submitting…' : 'Submit for verification')}</button>
        <Link className="small-btn" href="/dashboard/profile">{t('Cancel')}</Link>
      </div>
    </form>}
  </>;
}
