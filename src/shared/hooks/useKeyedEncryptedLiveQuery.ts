import { useLiveQuery } from 'dexie-react-hooks';
import { useDeviceKeyRevision } from '@/core/cloud/hooks/useDeviceKeyRevision';

interface Keyed<T> {
  key: string;
  value: T;
}

/**
 * A keyed encrypted live query: reruns on key-revision changes *and* guards
 * against a stale result from a previous key argument. While a query for a new
 * key is in flight the last key's value is suppressed (returns `undefined`)
 * rather than flashed, so a section/doc list never shows the wrong space's rows.
 */
export const useKeyedEncryptedLiveQuery = <T>(
  key: string | null | undefined,
  query: (key: string) => Promise<T>,
  emptyForNoKey: T,
): T | undefined => {
  const revision = useDeviceKeyRevision();
  const keyed = useLiveQuery<Keyed<T>>(async () => {
    if (!key) return { key: '', value: emptyForNoKey };
    return { key, value: await query(key) };
  }, [key, revision]);
  if (keyed === undefined) return undefined;
  if (!key) return keyed.value;
  return keyed.key === key ? keyed.value : undefined;
};
