'use client';
import {businessHandleMessage} from '@/lib/business-handle-messages';
import type {OwnerEditResult} from '@/lib/owner-edit-contract';
import {useRef,useState} from 'react';
import {unstable_rethrow} from 'next/navigation';
import Link from 'next/link';
import HandleField from './HandleField';
import LoadingBar from './LoadingBar';
import {useUiText} from '@/lib/i18n/ui';
import type {HandleSettings} from '@/lib/business-handle-runtime';
import useFormExitGuard from './useFormExitGuard';

export default function HandleSettingsForm({settings,businessId,admin=false,action,returnTo,cancelHref='/dashboard/settings',embedded=false}:{settings:HandleSettings;businessId:number;admin?:boolean;action:(form:FormData)=>Promise<OwnerEditResult>;returnTo?:'page'|'profile'|'showroom';cancelHref?:string;embedded?:boolean}) {
  const t=useUiText();const [ready,setReady]=useState(false);const [saving,setSaving]=useState(false);const [error,setError]=useState('');
  const inFlight=useRef(false);
  const formRef=useRef<HTMLFormElement>(null);
  const exit=useFormExitGuard(formRef,inFlight);
  const locked=!admin&&settings.nextChangeAt>Date.now();
  return <form ref={formRef} aria-busy={saving} className={embedded?"form-grid":"panel form-grid"} onSubmit={async event=>{event.preventDefault();if(inFlight.current||!ready||locked)return;const form=new FormData(event.currentTarget);inFlight.current=true;setSaving(true);setError('');try{const result=await action(form);if(result)setError(result.error);else exit.markSaved();}catch(error){try{unstable_rethrow(error);}catch(navigation){exit.allowExit();throw navigation;}setError('Unable to connect. Please try again.');}finally{inFlight.current=false;setSaving(false);}}}>
    {saving&&<div className="field full"><LoadingBar/></div>}
    {error?<p className="field full error" role="alert">{t(businessHandleMessage(error))}</p>:null}
    <fieldset disabled={saving} style={{display:'contents'}}>
    <input type="hidden" name="businessId" value={businessId}/><input type="hidden" name="expectedVersion" value={settings.contentVersion}/>
    {returnTo ? <input type="hidden" name="returnTo" value={returnTo}/> : null}
    {locked?<div className="field full"><p className="handle-address" dir="ltr">africmade.com/@{settings.handle}</p><p>{t('You can change your link once every 30 days. Contact support for help.')}</p><Link className="btn secondary" href="/dashboard/support">{t('Contact support')}</Link></div>:<>
      <HandleField currentHandle={settings.handle} onReady={setReady}/>
      <div className="field full"><small>{t('You can change your link once every 30 days.')}</small></div>
      {admin?<div className="field full"><label htmlFor="handle-reason">{t('Support reason')}</label><textarea id="handle-reason" name="reason" required minLength={5} maxLength={300}/></div>:null}
    </>}
    <div className="field full inline-actions">{!locked&&<button className="btn brand" disabled={!ready||saving}>{saving?t('Saving...'):t('Save link')}</button>}<button type="button" className="btn secondary" disabled={saving} onClick={()=>exit.requestExit(cancelHref)}>{t('Cancel')}</button></div>
    </fieldset>
    {exit.confirmation}
  </form>;
}
