import { apiUser } from '@/lib/auth';
import { ProducerVerificationError } from '@/lib/producer-verification';
import { readProducerEvidence } from '@/lib/producer-verification-postgres';
import { consumeRuntimeRateLimit } from '@/lib/rate-limit-runtime';

export const runtime = 'nodejs';
const headers = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Cross-Origin-Resource-Policy':'same-origin','Content-Security-Policy':"default-src 'none'; sandbox"};

export async function GET(request: Request, {params}: {params:Promise<{businessId:string;check:string}>}) {
  const actor = await apiUser();
  if (!actor) return Response.json({error:'Sign in to view verification evidence.'},{status:401,headers});
  try {
    const limit = await consumeRuntimeRateLimit(`producer-check-evidence:${actor.id}`,60,60*60*1000);
    if (!limit.allowed) return Response.json({error:'Please wait a moment and try again.'},
      {status:429,headers:{...headers,'Retry-After':String(limit.retryAfterSeconds)}});
    const version = new URL(request.url).searchParams.get('version');
    const document = await readProducerEvidence(actor,{...await params,version});
    const extension = document.mimeType === 'image/png' ? 'png' : document.mimeType === 'image/webp' ? 'webp' : 'jpg';
    return new Response(new Uint8Array(document.photo),{headers:{...headers,'Content-Type':document.mimeType,
      'Content-Length':String(document.photo.length),'Content-Disposition':`attachment; filename="verification-evidence.${extension}"`}});
  } catch (error) {
    return error instanceof ProducerVerificationError
      ? Response.json({error:error.status === 403 ? 'Verification evidence not found.' : error.message},
        {status:error.status === 403 ? 404 : error.status,headers})
      : Response.json({error:'Verification evidence could not be loaded.'},{status:503,headers});
  }
}
