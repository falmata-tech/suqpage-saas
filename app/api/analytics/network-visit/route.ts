import { handleShowroomNetworkVisit } from '@/lib/showroom-network-http';

export const runtime = 'nodejs';

export function POST(request: Request) {
  // Netlify serves the same URL by a function with the provider's network context.
  // Local fixture traffic may use a forwarded test address only on loopback.
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(request.url).hostname);
  const localMode = process.env.NODE_ENV !== 'production' || process.env.SUQPAGE_RUNTIME_PROFILE === 'browser-test';
  const local = loopback && localMode && process.env.NETLIFY !== 'true' && process.env.NETLIFY !== '1';
  const address = local ? request.headers.get('x-forwarded-for')?.split(',')[0] : undefined;
  return handleShowroomNetworkVisit(request, address);
}
