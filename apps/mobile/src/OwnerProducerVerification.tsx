import React, { useState } from 'react';
import type { OwnerProducerVerification as Verification } from '@africmade/contracts';
import { producerCanSubmit, producerStatusLabel } from '../../../lib/producer-verification';
import { useApp, useLoad } from './runtime';
import { Button, Card, Copy, Field } from './ui';
import ResourceLoading from './ResourceLoading';

function Evidence({initial, refresh}: {initial: Verification; refresh: () => void}) {
  const {t,ownerRequest} = useApp();
  const [saved,setSaved] = useState<Verification>();
  const [description,setDescription] = useState(initial.description);
  const [evidenceUrl,setEvidenceUrl] = useState(initial.evidenceUrl);
  const [additionalUrl,setAdditionalUrl] = useState(initial.additionalUrl);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const current = saved && saved.version >= initial.version ? saved : initial;
  if (!current.available) return <Copy>{t('Producer verification is available for real businesses.')}</Copy>;
  async function send() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      setSaved(await ownerRequest<Verification>('owner/producer-verification',{version:current.version,description,evidenceUrl,additionalUrl}));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Producer verification could not be saved.');
    } finally { setBusy(false); }
  }
  return <Card>
    <Copy heading>{t(producerStatusLabel(current.status))}</Copy>
    {current.ownerNote ? <><Copy heading>{t('Review feedback')}</Copy><Copy>{current.ownerNote}</Copy></> : null}
    {producerCanSubmit(current.status) ? <>
      <Copy muted>{t('Share public links that show your business making its products. Leave out private documents and passwords.')}</Copy>
      <Field label={t('What do you produce?')} value={description} onChangeText={setDescription} multiline maxLength={1500} editable={!busy}/>
      <Field label={t('Public evidence link')} value={evidenceUrl} onChangeText={setEvidenceUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={500} editable={!busy}/>
      <Field label={t('Second public link (optional)')} value={additionalUrl} onChangeText={setAdditionalUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={500} editable={!busy}/>
      {error ? <Copy>{t(error)}</Copy> : null}
      <Button label={t(busy?'Submitting…':'Submit for verification')} disabled={busy || !description.trim() || !evidenceUrl.trim()} onPress={send}/>
    </> : <Button secondary label={t('Refresh')} onPress={refresh}/>}
  </Card>;
}

export default function OwnerProducerVerification() {
  const {t,ownerRequest} = useApp();
  const load = useLoad(()=>ownerRequest<Verification>('owner/producer-verification'),[]);
  return <>
    <Copy big heading>{t('Producer verification')}</Copy>
    <ResourceLoading load={load} variant="editor"/>
    {load.data && <Evidence initial={load.data} refresh={()=>load.reload()}/>}
  </>;
}
