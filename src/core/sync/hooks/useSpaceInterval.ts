import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import { DEFAULT_INTERVAL_MIN, INHERIT_INTERVAL } from '@/core/sync/folder-sync/folderSync';

export interface SpaceIntervalState {
  own: number;
  effective: number;
}

export const useSpaceInterval = (
  spaceId: string | null | undefined,
): SpaceIntervalState =>
  useLiveQuery(
    async () => {
      if (!spaceId) {
        return { own: INHERIT_INTERVAL, effective: DEFAULT_INTERVAL_MIN };
      }
      const defaultRow = await db.syncConfigs.get('global');
      const defaultInterval = defaultRow
        ? defaultRow.intervalMin
        : DEFAULT_INTERVAL_MIN;
      const own = await db.syncConfigs.get(spaceId);
      const ownInterval = own ? own.intervalMin : INHERIT_INTERVAL;
      return {
        own: ownInterval,
        effective:
          ownInterval === INHERIT_INTERVAL ? defaultInterval : ownInterval,
      };
    },
    [spaceId],
  ) ?? { own: INHERIT_INTERVAL, effective: DEFAULT_INTERVAL_MIN };
