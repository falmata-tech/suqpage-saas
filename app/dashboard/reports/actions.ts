'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {requireUser} from '@/lib/auth';
import {listingReportPort} from '@/lib/listing-reports-postgres';
import {scheduleAttentionDelivery} from '@/lib/attention-after';
import {CatalogSafetyError} from '@/lib/catalog-safety';
export async function reviewReportAction(form:FormData){
  const actor=await requireUser();let error='';
  try{await listingReportPort.update(actor,{id:form.get('id'),version:form.get('version'),action:form.get('action'),assignedUserId:form.get('assignedUserId'),administratorId:form.get('administratorId')});}
  catch(e){error=e instanceof CatalogSafetyError?e.message:'Report could not be updated.';}
  const query = new URLSearchParams(error ? {error} : {saved:'1'});
  const report = String(form.get('id') ?? '');
  if (/^[1-9][0-9]{0,15}$/.test(report)) query.set('report',report);
  if(!error && form.get('action')==='escalate') scheduleAttentionDelivery();
  revalidatePath('/dashboard/reports');
  redirect('/dashboard/reports?'+query);
}
