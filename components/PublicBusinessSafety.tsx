'use client';
import {useEffect,useId,useRef,useState,type ReactNode} from 'react';
import {X} from 'lucide-react';
import {useUiText} from '@/lib/i18n/ui';
import {REPORT_REASONS,listingReportReference,type ReportReason} from '@/lib/catalog-safety';
import CopyableReference from './CopyableReference';
import styles from './PublicBusinessSafety.module.css';

export default function PublicBusinessSafety({business,productId,disabled,children}:{business:{id:number;name:string};productId?:number;disabled?:boolean;children:(action:ReactNode)=>ReactNode}){
  const t=useUiText();
  const [open,setOpen]=useState(false),[reason,setReason]=useState<ReportReason>(REPORT_REASONS[0]),[details,setDetails]=useState(''),[reference,setReference]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null),key=useRef(''),inFlight=useRef(false),reasonInput=useRef<HTMLSelectElement>(null),receiptHeading=useRef<HTMLHeadingElement>(null);
  const id=useId(),titleId=`${id}-listing-title`,dialogId=`${id}-listing-report`;
  const label=t(productId?'Report product':'Report business');
  useEffect(()=>setOpen(false),[business.id,productId]);
  useEffect(()=>{if(open)dialog.current?.showModal();else dialog.current?.close();},[open]);
  useEffect(()=>{if(open)(reference?receiptHeading.current:reasonInput.current)?.focus();},[open,reference]);
  function start(){key.current=crypto.randomUUID();setReason(REPORT_REASONS[0]);setDetails('');setReference('');setError('');setOpen(true);}
  function close(){if(!inFlight.current)setOpen(false);}
  async function submit(event:React.FormEvent){
    event.preventDefault();if(inFlight.current)return;
    inFlight.current=true;setError('');setBusy(true);
    try{
      const response=await fetch('/api/catalog/reports',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({businessId:business.id,productId:productId??null,reason,details,idempotencyKey:key.current})});
      const result=await response.json();
      if(!response.ok||typeof result.receipt!=='string')throw Error(result.error||'Report could not be saved.');
      setReference(listingReportReference(result.receipt));
    }catch(cause){setError(cause instanceof Error?cause.message:'Please try again.');}
    finally{inFlight.current=false;setBusy(false);}
  }
  if(disabled)return children(null);
  const action=<div className={styles.actions} data-listing-report><button type="button" aria-haspopup="dialog" aria-controls={dialogId} aria-expanded={open} onClick={start}>{label}</button></div>;
  return <>{children(action)}
    <dialog ref={dialog} id={dialogId} className={styles.dialog} onCancel={event=>{event.preventDefault();close();}} aria-labelledby={titleId}>
      <div className={styles.heading}><h2 id={titleId} tabIndex={reference?-1:undefined} ref={receiptHeading}>{reference?t('Report received.'):label}</h2><button type="button" aria-label={t('Close')} disabled={busy} onClick={close}><X/></button></div>
      <p className={styles.businessName}>{business.name}</p>
      {reference?<div className={styles.options}>
        <CopyableReference label="Report reference" reference={reference}/>
        <button type="button" onClick={close}>{t('Done')}</button>
      </div>:<form onSubmit={submit}>
        <label htmlFor={`${id}-report-reason`}>{t('Reason')}</label><select ref={reasonInput} id={`${id}-report-reason`} disabled={busy} value={reason} onChange={event=>{setReason(event.target.value as ReportReason);key.current=crypto.randomUUID();}}>{REPORT_REASONS.map(value=><option key={value} value={value}>{t(value)}</option>)}</select>
        <label htmlFor={`${id}-report-details`}>{t('Details (optional)')}</label><textarea id={`${id}-report-details`} disabled={busy} maxLength={1500} rows={4} value={details} onChange={event=>{setDetails(event.target.value);key.current=crypto.randomUUID();}}/>
        {error&&<p role="alert">{t(error)}</p>}<button className="btn brand" disabled={busy}>{t(busy?'Sending…':'Send report')}</button>
        <button type="button" className={styles.cancel} disabled={busy} onClick={close}>{t('Cancel')}</button>
      </form>}
    </dialog>
  </>;
}
