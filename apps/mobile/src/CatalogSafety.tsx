import React,{useRef,useState} from 'react';
import {View,Pressable,Text} from 'react-native';
import {REPORT_REASONS,listingReportReference,type ReportReason} from '../../../lib/catalog-safety';
import {request,useApp} from './runtime';
import {Button,Copy,Field,Status,Chip,s,colors} from './ui';
import {Sheet} from './chrome';
import {randomUUID} from 'expo-crypto';
import ReceiptReference from './ReceiptReference';

export function CatalogSafety({business,productId,children}:{business:{id:number;name:string};productId?:number;children:React.ReactNode}){
  const {t}=useApp();
  const [open,setOpen]=useState(false),[reason,setReason]=useState<ReportReason>(REPORT_REASONS[0]),[details,setDetails]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[reference,setReference]=useState('');
  const key=useRef(''),inFlight=useRef(false),reportOpen=useRef(false);
  const label=t(productId?'Report product':'Report business');
  function start(){key.current=randomUUID();reportOpen.current=true;setReason(REPORT_REASONS[0]);setDetails('');setReference('');setError('');setOpen(true);}
  function close(){if(!inFlight.current){reportOpen.current=false;setOpen(false);}}
  async function report(){
    if(inFlight.current||!reportOpen.current||reference)return;
    inFlight.current=true;setBusy(true);setError('');
    try{
      const result=await request<{receipt:string}>('reports',{body:{businessId:business.id,productId:productId??null,reason,details,idempotencyKey:key.current}});
      setReference(listingReportReference(result.receipt));
    }catch(cause){setError(cause instanceof Error?cause.message:'Report could not be saved.');}
    finally{inFlight.current=false;setBusy(false);}
  }
  return <>{children}
    <Pressable testID="listing-report" accessibilityRole="button" accessibilityLabel={label} onPress={start}
      style={{minHeight:48,minWidth:48,justifyContent:'center',paddingHorizontal:8,alignSelf:'flex-end'}}>
      <Text style={{color:colors.muted,fontSize:13,textDecorationLine:'underline'}}>{label}</Text>
    </Pressable>
    <Sheet visible={open} title={reference?t('Report received.'):label} onClose={close}>{open&&<View style={{gap:14}}>
      <Copy>{business.name}</Copy>
      {reference?<>
        <ReceiptReference reference={reference} label="Report reference"/>
        <Button label={t('Done')} onPress={close}/>
      </>:<>
        <Copy>{t('Reason')}</Copy><View pointerEvents={busy?'none':'auto'} style={s.wrap}>{REPORT_REASONS.map(value=><Chip key={value} minHeight={48} label={t(value)} selected={reason===value} onPress={()=>{if(inFlight.current)return;setReason(value);key.current=randomUUID();setError('');}}/>)}</View>
        <Field label={t('Details (optional)')} value={details} multiline editable={!busy} maxLength={1500} onChangeText={value=>{if(inFlight.current)return;setDetails(value);key.current=randomUUID();setError('');}}/>
        <Status loading={busy} error={error} retry={error?()=>void report():undefined}/>
        <Button label={t(busy?'Sending…':'Send report')} disabled={busy} onPress={()=>void report()}/>
        <Button secondary label={t('Cancel')} disabled={busy} onPress={close}/>
      </>}
    </View>}</Sheet>
  </>;
}
