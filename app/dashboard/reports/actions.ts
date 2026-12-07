'use server';
import {isListingReportId,reportListView,reportDetailHref,reportListHref} from '@/lib/listing-report-navigation';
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
  const notice=error?{error}:{saved:'1'};
  const report=String(form.get('id')??'');
  const view=reportListView({status:form.get('nav_status'),q:form.get('nav_q'),page:form.get('nav_page')});
  if(!error && form.get('action')==='escalate') scheduleAttentionDelivery();
  revalidatePath('/dashboard/reports');
  if(isListingReportId(report))revalidatePath('/dashboard/reports/'+Number(report));
  redirect(isListingReportId(report)?reportDetailHref(report,view,notice):reportListHref(view,notice));
}
