import { apiUser } from '@/lib/auth';
import { readProducerEvidenceUpload } from '@/lib/producer-verification-evidence';
import { ProducerVerificationError } from '@/lib/producer-verification';
import { submitProducerCheck } from '@/lib/producer-verification-postgres';
import { consumeRuntimeRateLimit } from '@/lib/rate-limit-runtime';
import { assertSameOrigin } from '@/lib/security';

export const runtime = 'nodejs';
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};

export async function POST(request: Request) {
  const actor = await apiUser();
  if (!actor) return Response.json({error:'Sign in to submit verification evidence.'},{status:401,headers});
  try {
    try { assertSameOrigin(request); } catch { throw new ProducerVerificationError('Invalid request origin.',403); }
    if (actor.access_role !== 'client' || !actor.business_id) throw new ProducerVerificationError('Producer verification access denied.',403);
    const limit = await consumeRuntimeRateLimit(`producer-check-upload:${actor.id}`,12,60*60*1000);
    if (!limit.allowed) return Response.json({error:'Please wait a moment and try again.'},
      {status:429,headers:{...headers,'Retry-After':String(limit.retryAfterSeconds)}});
    const result = await submitProducerCheck(actor,await readProducerEvidenceUpload(request));
    return Response.json(result,{status:201,headers});
  } catch (error) {
    return error instanceof ProducerVerificationError
      ? Response.json({error:error.message},{status:error.status,headers})
      : Response.json({error:'Producer verification could not be saved.'},{status:503,headers});
  }
}
