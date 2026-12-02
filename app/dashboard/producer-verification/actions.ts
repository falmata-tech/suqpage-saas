'use server';

import type { OwnerProducerVerification } from '@africmade/contracts';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/lib/auth';
import { ProducerVerificationError } from '@/lib/producer-verification';
import { submitProducerVerification } from '@/lib/producer-verification-postgres';

export type ProducerSubmissionState = { saved?: OwnerProducerVerification; error?: string };

export async function submitProducerEvidence(_: ProducerSubmissionState, form: FormData): Promise<ProducerSubmissionState> {
  const actor = await requireUser();
  try {
    const saved = await submitProducerVerification(actor, {
      version:form.get('version'), description:form.get('description'),
      evidenceUrl:form.get('evidenceUrl'), additionalUrl:form.get('additionalUrl'),
    });
    revalidatePath('/dashboard/verification');
    return { saved };
  } catch (error) {
    return { error:error instanceof ProducerVerificationError ? error.message : 'Producer verification could not be saved.' };
  }
}
