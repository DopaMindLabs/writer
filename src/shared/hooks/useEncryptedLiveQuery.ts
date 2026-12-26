import type { DependencyList } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useDeviceKeyRevision } from '@/core/cloud/hooks/useDeviceKeyRevision';

/**
 * `useLiveQuery` for reads of encrypted, row-sealed cloud tables (spaces,
 * sections, docs, notes, …). Dexie only re-runs a live query when a table it
 * read emits a change; acquiring the device key changes no content row, so a
 * keyless device's hidden rows would stay hidden until reload. Folding the
 * device-key revision into the dependency array forces the query to re-evaluate
 * the instant the key is acquired, reloaded (cross-tab), or forgotten — the
 * query itself never needs to read the number.
 *
 * Local-only tables (settings, backups, syncs, docUpdates, …) must keep using the
 * plain `useLiveQuery`: they are never sealed, so re-running them on key changes
 * would be pure churn.
 */
export function useEncryptedLiveQuery<T>(
  query: () => Promise<T> | T,
  deps?: DependencyList,
): T | undefined;
export function useEncryptedLiveQuery<T, TDefault>(
  query: () => Promise<T> | T,
  deps: DependencyList,
  defaultResult: TDefault,
): T | TDefault;
export function useEncryptedLiveQuery<T, TDefault>(
  query: () => Promise<T> | T,
  deps: DependencyList = [],
  defaultResult?: TDefault,
): T | TDefault | undefined {
  const revision = useDeviceKeyRevision();
  return useLiveQuery(query, [...deps, revision], defaultResult as TDefault);
}
