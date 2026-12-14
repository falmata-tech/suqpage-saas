import {Redirect} from 'expo-router';
import {useState} from 'react';
import {useApp} from '../src/runtime';
import {deviceBlocking,useBlockedBusinesses} from '../src/blocked-businesses';
import {Screen,Copy,Card,Button,Status} from '../src/ui';
import {ResourceSkeleton} from '../src/ResourceLoading';

export default function Blocked() {
  const {t}=useApp(), {list,ready,busy,save}=useBlockedBusinesses();
  const [error,setError]=useState('');
  if(!deviceBlocking)return <Redirect href="/"/>;
  async function unblock(id:number) {
    setError('');
    try { await save(rows=>rows.filter(row=>row.id!==id)); }
    catch { setError('Could not save blocked businesses. Try again.'); }
  }
  return <Screen>
    <Copy big heading>{t('Blocked businesses')}</Copy>
    <Copy muted>{t('This block applies only on this device.')}</Copy>
    {!ready?<ResourceSkeleton variant="rows"/>:<Status error={error}/>}
    {ready&&list.length===0&&<Copy>{t('No blocked businesses.')}</Copy>}
    {list.map(business=><Card key={business.id}>
      <Copy big>{business.name}</Copy>
      <Button secondary disabled={busy} label={t('Unblock business')} onPress={()=>void unblock(business.id)}/>
    </Card>)}
  </Screen>;
}
