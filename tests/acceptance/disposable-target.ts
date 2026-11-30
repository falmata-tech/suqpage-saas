import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const {browserSupabasePorts, inspectBrowserServices, browserServicesReady} =
  createRequire(path.resolve('package.json'))('./scripts/acceptance-supabase-readiness.mjs') as {
    browserSupabasePorts(): {api: number; db: number};
    inspectBrowserServices(projectId: string): unknown;
    browserServicesReady(projectId: string, services: unknown): boolean;
  };

const loopback = ['127.0.0.1', 'localhost'];

// Verify the current runner project and local bindings before direct fixture access.
export function disposableBrowserTarget(baseURL: string | undefined) {
  const env = process.env;
  const credentials = env.SUQPAGE_TEST_CREDENTIALS || '';
  const runnerRoot = path.dirname(credentials);
  if (
    env.SUQPAGE_RUNTIME_PROFILE !== 'browser-test' ||
    env.SUQPAGE_LOCAL_SUPABASE_PROFILE !== 'browser-test' ||
    env.SUQPAGE_DATABASE_DRIVER !== 'postgres' ||
    !baseURL || baseURL !== env.SUQPAGE_TEST_BASE_URL ||
    credentials !== env.SUQPAGE_CREDENTIAL_PATH || path.basename(credentials) !== 'credentials.txt' ||
    path.dirname(runnerRoot) !== os.tmpdir() ||
    !/^suqpage-acceptance-[A-Za-z0-9]+$/.test(path.basename(runnerRoot))
  ) throw new Error('Browser acceptance data access requires its disposable runner target.');

  const ports = browserSupabasePorts();
  const connectionString = env.SUQPAGE_POSTGRES_URL || '';
  let origin: URL, provider: URL, database: URL;
  try {
    origin = new URL(baseURL);
    provider = new URL(env.SUQPAGE_SUPABASE_URL || '');
    database = new URL(connectionString);
  } catch {
    throw new Error('Browser acceptance requires valid disposable app, API and database bindings.');
  }
  if (
    origin.protocol !== 'http:' || origin.hostname !== '127.0.0.1' || !origin.port ||
    provider.protocol !== 'http:' || !loopback.includes(provider.hostname) || Number(provider.port) !== ports.api ||
    env.NEXT_PUBLIC_SUPABASE_URL !== env.SUQPAGE_SUPABASE_URL ||
    !loopback.includes(database.hostname) || Number(database.port) !== ports.db ||
    connectionString !== env.SUQPAGE_POSTGRES_DIRECT_URL || connectionString !== env.SUQPAGE_LOCAL_POSTGRES_URL
  ) throw new Error('Browser acceptance database and API bindings differ from its disposable runner.');

  const config = fs.readFileSync(path.join(runnerRoot, 'supabase-browser-project/supabase/config.toml'), 'utf8');
  const projectId = /^project_id = "([^"]+)"$/m.exec(config)?.[1] || '';
  const apiPort = Number(/^\[api\]\r?\n[\s\S]*?^port = (\d+)$/m.exec(config)?.[1]);
  const dbPort = Number(/^\[db\]\r?\n[\s\S]*?^port = (\d+)$/m.exec(config)?.[1]);
  if (
    !/^suqpage-browser-[0-9]+$/.test(projectId) || apiPort !== ports.api || dbPort !== ports.db ||
    !browserServicesReady(projectId, inspectBrowserServices(projectId))
  ) throw new Error('Browser acceptance disposable project identity and readiness could not be verified.');

  return {origin: origin.origin, connectionString};
}

export function browserCaptureTarget(baseURL: string) {
  const origin = new URL(baseURL);
  const provider = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || '');
  const database = new URL(process.env.SUQPAGE_POSTGRES_URL || '');
  const disposable = process.env.SUQPAGE_RUNTIME_PROFILE === 'browser-test' ||
    process.env.SUQPAGE_LOCAL_SUPABASE_PROFILE === 'browser-test';
  if (disposable) {
    disposableBrowserTarget(baseURL);
  } else if (
    origin.protocol !== 'http:' || !loopback.includes(origin.hostname) ||
    provider.protocol !== 'http:' || !loopback.includes(provider.hostname) || provider.port !== '54321' ||
    !['postgres:', 'postgresql:'].includes(database.protocol) || !loopback.includes(database.hostname) || database.port !== '54322'
  ) {
    throw new Error('Standalone captures require the standard local Supabase bindings.');
  }
  return { provider, database, disposable };
}
