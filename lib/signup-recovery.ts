/** A fresh status read can recover a committed setup; it never repeats a write. */
export async function recoverWebSignup(fetcher: typeof fetch = fetch): Promise<string | null> {
  try {
    const response = await fetcher('/api/signup', { cache: 'no-store', signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (!body || typeof body !== 'object' || !('destination' in body)) return null;
    return body.destination === '/dashboard' || body.destination === '/dashboard/page-editor?view=preview'
      ? body.destination : null;
  } catch { return null; }
}
