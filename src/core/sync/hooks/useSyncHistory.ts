import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import type { SyncEntry } from '@/core/database/schema';

export const useSyncHistory = (spaceId?: string | null): SyncEntry[] =>
  useLiveQuery(
    async () => {
      const rows = spaceId
        ? await db.syncs.where('spaceId').equals(spaceId).toArray()
        : await db.syncs.toArray();
      return rows.sort((a, b) => b.when - a.when);
    },
    [spaceId],
    [],
  );
