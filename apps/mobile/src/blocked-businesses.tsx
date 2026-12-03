import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import {Platform} from 'react-native';
import {blockedBusinesses, excludedBusinessIds, type BlockedBusiness} from '../../../lib/catalog-safety';
import {secure} from './runtime';

const key = 'suqpage-blocked-businesses-v1';
export const deviceBlocking = Platform.OS === 'android';
type Change = (list: BlockedBusiness[]) => BlockedBusiness[];
type Preferences = {list: BlockedBusiness[]; ready: boolean; busy: boolean; save: (change: Change) => Promise<void>};
const Context = createContext<Preferences | null>(null);

async function readPreferences() {
  const ids = excludedBusinessIds(JSON.parse(await secure.getItem(key) || '[]'));
  const rows = await Promise.all(ids.map(async id => {
    try {
      const row = blockedBusinesses([JSON.parse(await secure.getItem(key + '-' + id) || 'null')])[0];
      return row.id === id ? row : null;
    } catch {
      return null;
    }
  }));
  return rows.filter((row): row is BlockedBusiness => row !== null);
}

export function BlockedBusinessProvider({children}: {children: React.ReactNode}) {
  const [list, setList] = useState<BlockedBusiness[]>([]);
  const [ready, setReady] = useState(!deviceBlocking);
  const [busy, setBusy] = useState(false);
  const saved = useRef(list);
  const writing = useRef(false);
  useEffect(() => {
    if (!deviceBlocking) return;
    let active = true;
    void readPreferences().then(rows => {
      if (active) {
        saved.current = rows;
        setList(rows);
      }
    }).catch(() => {}).finally(() => {
      if (active) setReady(true);
    });
    return () => { active = false; };
  }, []);

  async function save(change: Change) {
    if (!deviceBlocking || !ready || writing.current) throw new Error('Blocked business preferences are unavailable.');
    writing.current = true;
    setBusy(true);
    try {
      const previous = saved.current;
      const next = blockedBusinesses(change(previous));
      const previousIds = new Set(previous.map(row => row.id));
      await Promise.all(next.filter(row => !previousIds.has(row.id))
        .map(row => secure.setItem(key + '-' + row.id, JSON.stringify(row))));
      await secure.setItem(key, JSON.stringify(next.map(row => row.id)));
      saved.current = next;
      setList(next);
      const kept = new Set(next.map(row => row.id));
      await Promise.allSettled(previous.filter(row => !kept.has(row.id)).map(row => secure.removeItem(key + '-' + row.id)));
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return <Context.Provider value={{list, ready, busy, save}}>{children}</Context.Provider>;
}

export function useBlockedBusinesses() {
  const preferences = useContext(Context);
  if (!preferences) throw new Error('Missing catalog preferences.');
  return preferences;
}
