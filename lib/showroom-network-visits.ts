import { isIP } from 'node:net';
import { runtimeGet, runtimeRun } from './runtime-sql';
import { hashPrivateValue } from './security-core';

const DAY_MS = 86_400_000;
const ESTIMATE_DAYS = 30;
const RETENTION_DAYS = 35;

export function normalizeVisitAddress(input?: string | null) {
  const address = input?.trim();
  if (!address) return;
  const family = isIP(address);
  if (family === 4) return address;
  if (family !== 6 || address.includes('%')) return;
  const canonical = new URL(`http://[${address}]/`).hostname.slice(1, -1);
  const mapped = /^::ffff:([a-f0-9]{1,4}):([a-f0-9]{1,4})$/.exec(canonical);
  if (!mapped) return canonical;
  return mapped.slice(1).flatMap(part => {
    const value = Number.parseInt(part, 16);
    return [value >> 8, value & 255];
  }).join('.');
}

function utcDay(at: number) {
  return new Date(at).toISOString().slice(0, 10);
}

export async function recordShowroomNetworkVisit(handle: string, address: string, now = Date.now()) {
  const normalized = normalizeVisitAddress(address);
  if (!normalized) return;
  const business = await runtimeGet<{ id: number }>(`
    SELECT id FROM businesses WHERE handle = ? AND status = 'active'
  `, [handle]);
  if (!business) return;
  const day = utcDay(now);
  const hash = hashPrivateValue(`showroom-network|${business.id}|${day}|${normalized}`);
  await runtimeRun(`
    INSERT INTO showroom_network_visits(business_id, visit_day, network_hash)
    SELECT id, ?::date, ? FROM businesses WHERE id = ? AND status = 'active'
    ON CONFLICT DO NOTHING
  `, [day, hash, business.id]);
}

export async function estimatedShowroomVisits(businessId: number, now = Date.now()) {
  const row = await runtimeGet<{ total: number }>(`
    SELECT COUNT(*) AS total FROM showroom_network_visits
    WHERE business_id = ? AND visit_day BETWEEN ?::date AND ?::date
  `, [businessId, utcDay(now - (ESTIMATE_DAYS - 1) * DAY_MS), utcDay(now)]);
  return Number(row?.total ?? 0);
}

export async function pruneShowroomNetworkVisits(now = Date.now()) {
  const schema = await runtimeGet<{ present: boolean }>(`
    SELECT to_regclass(current_schema() || '.showroom_network_visits') IS NOT NULL AS present
  `);
  if (!schema?.present) return;
  await runtimeRun(`
    WITH expired AS (
      SELECT business_id, visit_day, network_hash FROM showroom_network_visits
      WHERE visit_day <= ?::date ORDER BY visit_day, business_id, network_hash LIMIT 500
    )
    DELETE FROM showroom_network_visits AS visits USING expired
    WHERE (visits.business_id, visits.visit_day, visits.network_hash) =
      (expired.business_id, expired.visit_day, expired.network_hash)
  `, [utcDay(now - RETENTION_DAYS * DAY_MS)]);
}
