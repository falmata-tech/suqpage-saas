import type { MarketplaceDiscoveryView } from './discovery';

const pending = new Map<string, Promise<MarketplaceDiscoveryView>>();
const MAX_PENDING_SEARCHES = 64;

/** Join identical public reads only while running; retain no settled results. */
export function coalescePublicDiscovery(key: string, load: () => Promise<MarketplaceDiscoveryView>) {
  const existing = pending.get(key);
  if (existing) return existing;
  if (pending.size >= MAX_PENDING_SEARCHES) return load();
  const result = Promise.resolve().then(load);
  pending.set(key, result);
  void result.finally(() => {
    if (pending.get(key) === result) pending.delete(key);
  }).catch(() => {});
  return result;
}

const pendingReads = new Map<string, Promise<unknown[]>>();

/** Share identical public SQL only while running, including across result pages.
 * Copy each result so one caller's fuzzy-result append cannot change another's.
 */
export async function coalescePublicDiscoveryRead<T>(key: string, load: () => Promise<T[]>): Promise<T[]> {
  let result = pendingReads.get(key) as Promise<T[]> | undefined;
  if (!result) {
    if (pendingReads.size >= MAX_PENDING_SEARCHES) return load();
    result = Promise.resolve().then(load);
    pendingReads.set(key, result);
    const active = result;
    void active.finally(() => {
      if (pendingReads.get(key) === active) pendingReads.delete(key);
    }).catch(() => {});
  }
  return structuredClone(await result);
}
