import { normalizeVisitAddress, recordShowroomNetworkVisit } from './showroom-network-visits';

function isLoopback(url: URL) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
}

/** Only the hosted provider supplies an address in production. */
export async function handleShowroomNetworkVisit(request: Request, providerAddress?: string | null) {
  const response = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
  if (request.method !== 'POST') return response(405);
  const target = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== target.origin) {
    try {
      if (!isLoopback(target) || !isLoopback(new URL(origin))) return response(403);
    } catch { return response(403); }
  }
  const address = normalizeVisitAddress(providerAddress);
  if (!address) return response(204);
  const reader = request.body?.getReader();
  if (!reader) return response(400);
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 256) {
        await reader.cancel();
        return response(413);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
  } catch { return response(400); }
  const handle = new URLSearchParams(text).get('handle');
  if (!handle || !/^[a-z0-9-]{3,80}$/.test(handle)) return response(400);
  try {
    await recordShowroomNetworkVisit(handle, address);
    return response(204);
  } catch {
    console.error('Showroom visit estimate', { category: 'visit_write_failed' });
    return response(503);
  }
}
