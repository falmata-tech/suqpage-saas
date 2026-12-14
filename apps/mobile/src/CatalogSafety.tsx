import React,{useRef,useState} from 'react';
import {View,Pressable,Text} from 'react-native';
import {router} from 'expo-router';
import {REPORT_REASONS,listingReportReference,type BlockedBusiness,type ReportReason} from '../../../lib/catalog-safety';
import {request,useApp} from './runtime';
import {Button,Copy,Field,Status,Chip,s,colors} from './ui';
import {Sheet} from './chrome';
import {randomUUID} from 'expo-crypto';
import ReceiptReference from './ReceiptReference';
import {deviceBlocking,useBlockedBusinesses} from './blocked-businesses';
import {ResourceSkeleton} from './ResourceLoading';

function FooterAction({label,testID,onPress}:{label:string;testID:string;onPress:()=>void}){
  return <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
    style={{minHeight:48,minWidth:48,maxWidth:'100%',justifyContent:'center',paddingHorizontal:8}}>
    <Text style={{color:colors.muted,fontSize:13,textDecorationLine:'underline'}}>{label}</Text>
  </Pressable>;
}

export function CatalogSafety({business,productId,children}:{business:BlockedBusiness;productId?:number;children:React.ReactNode}){
  const {t}=useApp();
  const preferences=useBlockedBusinesses();
  const blocked=preferences.list.some(row=>row.id===business.id);
  const [confirm,setConfirm]=useState(false),[blockError,setBlockError]=useState('');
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
  async function changeBlock(value:boolean){
    if(preferences.busy) return;
    setBlockError('');
    try{
      await preferences.save(list=>{
        const others=list.filter(row=>row.id!==business.id);
        return value?[...others,business]:others;
      });
      setConfirm(false);
    }catch{
      setBlockError('Could not save blocked businesses. Try again.');
    }
  }
  if(!preferences.ready)return <ResourceSkeleton variant={productId?'product':'showroom'}/>;
  if(blocked)return <View testID="blocked-listing" style={{padding:24,gap:12}}>
    <Copy big heading>{t('Business blocked.')}</Copy>
    <Copy>{business.name}</Copy><Copy muted>{t('This block applies only on this device.')}</Copy>
    <Button label={t('Unblock business')} disabled={preferences.busy} onPress={()=>void changeBlock(false)}/>
    <FooterAction label={t('Blocked businesses')} testID="manage-blocked-businesses" onPress={()=>router.push('/blocked-businesses')}/>
    <Status error={blockError}/>
  </View>;
  return <>{children}
    <View style={{flexDirection:'row',flexWrap:'wrap',justifyContent:'flex-end'}}>
      <FooterAction label={label} testID="listing-report" onPress={start}/>
      {deviceBlocking&&<FooterAction label={t('Block business')} testID="listing-block" onPress={()=>{setBlockError('');setConfirm(true);}}/>}
    </View>
    {deviceBlocking&&<Sheet visible={confirm} title={t('Block business')} onClose={()=>{if(!preferences.busy)setConfirm(false);}}>{confirm&&<View style={{gap:14}}>
      <Copy>{business.name}</Copy>
      <Copy>{t('This block applies only on this device.')}</Copy>
      <Status error={blockError}/>
      <Button label={t('Block business')} disabled={preferences.busy} onPress={()=>void changeBlock(true)}/>
      <Button secondary label={t('Cancel')} disabled={preferences.busy} onPress={()=>setConfirm(false)}/>
    </View>}</Sheet>}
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
