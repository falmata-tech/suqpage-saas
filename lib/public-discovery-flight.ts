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
