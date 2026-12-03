import React, { useState } from 'react';
import { Platform } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import type { OwnerProducerVerification as Verification } from '@africmade/contracts';
import { producerCanSubmit, producerStatusLabel } from '../../../lib/producer-verification';
import { acceptsPrivateProducerEvidence, privateProducerCheckLabel, privateProducerChecks, privateProducerFileGuidance, privateProducerImageTypes, privateProducerMaxFileSize } from '../../../lib/producer-verification-presentation';
import { useApp, useLoad } from './runtime';
import { Button, Card, Copy, Field, Status } from './ui';
import ResourceLoading from './ResourceLoading';

function Evidence({initial, refresh}: {initial: Verification; refresh: () => void}) {
  const {t,ownerRequest} = useApp();
  const [saved,setSaved] = useState<Verification>();
  const [description,setDescription] = useState(initial.description);
  const [evidenceUrl,setEvidenceUrl] = useState(initial.evidenceUrl);
  const [additionalUrl,setAdditionalUrl] = useState(initial.additionalUrl);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [uploading,setUploading] = useState('');
  const [uploadNotice,setUploadNotice] = useState('');
  const current = saved && saved.version >= initial.version ? saved : initial;
  if (!current.available) return <Copy>{t('Producer verification is available for real businesses.')}</Copy>;
  async function send() {
    if (busy || uploading) return;
    setBusy(true);
    setError('');
    try {
      setSaved(await ownerRequest<Verification>('owner/producer-verification',{version:current.version,description,evidenceUrl,additionalUrl}));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Producer verification could not be saved.');
    } finally { setBusy(false); }
  }
  async function upload(check: string) {
    if (busy || uploading) return;
    setUploading(check);
    setUploadNotice('');
    setError('');
    let cachedFile: File | undefined;
    try {
      const picked = await DocumentPicker.getDocumentAsync({type:privateProducerImageTypes,copyToCacheDirectory:true,multiple:false});
      if (picked.canceled) return;
      const file = picked.assets[0];
      if (Platform.OS !== 'web') cachedFile = new File(file.uri);
      if ((file.size ?? cachedFile?.size ?? 0) > privateProducerMaxFileSize) throw new Error(privateProducerFileGuidance);
      const form = new FormData();
      form.set('version',String(current.version));
      form.set('check',check);
      if (cachedFile) form.append('document',cachedFile,file.name);
      else form.set('document',file.file ?? await (await fetch(file.uri)).blob(),file.name);
      setSaved(await ownerRequest<Verification>('owner/producer-verification/evidence',undefined,form));
      setUploadNotice('Verification evidence was added.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Producer verification could not be saved.');
    } finally {
      try { cachedFile?.delete(); } catch { /* The upload result remains available if the cache has already been cleared. */ }
      setUploading('');
    }
  }
  return <>
    <Card>
      <Copy heading>{t('Private verification documents')}</Copy>
      <Copy muted>{t('Verification documents stay private. Your showroom shows only the status of each check.')}</Copy>
      <Status error={error ? t(error) : ''}/>
      {uploadNotice ? <Copy>{t(uploadNotice)}</Copy> : null}
    </Card>
    {privateProducerChecks.map(item => {
      const check = current.checks?.[item.key];
      const status = check?.status ?? 'not_started';
      return <Card key={item.key}>
        <Copy heading>{t(item.label)}</Copy>
        <Copy>{t(privateProducerCheckLabel(status))}</Copy>
        {check?.ownerNote ? <Copy>{check.ownerNote}</Copy> : null}
        {acceptsPrivateProducerEvidence(status) && <>
          <Copy muted>{t(item.evidenceLabel)}. {t(privateProducerFileGuidance)}</Copy>
          <Button secondary wrapLabel disabled={busy || Boolean(uploading)} onPress={() => void upload(item.key)}
            label={t(uploading === item.key ? 'Submitting…' : check?.hasEvidence ? 'Replace evidence' : 'Upload evidence')}/>
        </>}
      </Card>;
    })}
  <Card>
    <Copy heading>{t('Production evidence')}</Copy>
    <Copy heading>{t(producerStatusLabel(current.status))}</Copy>
    {current.ownerNote ? <><Copy heading>{t('Review feedback')}</Copy><Copy>{current.ownerNote}</Copy></> : null}
    {producerCanSubmit(current.status) ? <>
      <Copy muted>{t('Share public links that show your business making its products. Leave out private documents and passwords.')}</Copy>
      <Field label={t('What do you produce?')} value={description} onChangeText={setDescription} multiline maxLength={1500} editable={!busy}/>
      <Field label={t('Public evidence link')} value={evidenceUrl} onChangeText={setEvidenceUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={500} editable={!busy}/>
      <Field label={t('Second public link (optional)')} value={additionalUrl} onChangeText={setAdditionalUrl} autoCapitalize="none" autoCorrect={false} keyboardType="url" maxLength={500} editable={!busy}/>
      <Button label={t(busy?'Submitting…':'Submit for verification')} disabled={busy || Boolean(uploading) || !description.trim() || !evidenceUrl.trim()} onPress={send}/>
    </> : <Button secondary label={t('Refresh')} onPress={refresh}/>}
  </Card></>;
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
