'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { ProducerVerificationError } from '@/lib/producer-verification';
import { reviewProducerVerification } from '@/lib/producer-verification-postgres';

export async function reviewProducerCase(form: FormData) {
  const actor = await requireUser();
  const businessId = form.get('businessId');
  let error = '';
  try {
    await reviewProducerVerification(actor,{
      businessId, version:form.get('version'), action:form.get('action'),
      note:form.get('note'), assignedUserId:form.get('assignedUserId'),
      check:form.get('check'),
    });
  } catch (cause) {
    error = cause instanceof ProducerVerificationError ? cause.message : 'Producer verification could not be saved.';
  }
  const query = new URLSearchParams(error ? {error} : {saved:'1'});
  if (typeof businessId === 'string' && /^\d{1,16}$/.test(businessId)) query.set('case',businessId);
  for (const key of ['status','q','page']) {
    const value = form.get(key);
    if (typeof value === 'string' && value) query.set(key,value.slice(0,120));
  }
  revalidatePath('/dashboard/verification');
  revalidatePath('/dashboard/admin');
  redirect('/dashboard/verification?'+query.toString());
}
