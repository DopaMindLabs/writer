import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import { DEFAULT_INTERVAL_MIN } from '@/core/sync/folder-sync/folderSync';

export const useDefaultInterval = (): number =>
  useLiveQuery(async () => {
    const row = await db.syncConfigs.get('global');
    return row ? row.intervalMin : DEFAULT_INTERVAL_MIN;
  }, []) ?? DEFAULT_INTERVAL_MIN;
