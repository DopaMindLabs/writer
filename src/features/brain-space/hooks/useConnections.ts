import { db } from '@/core/database/db';
import type { Connection } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useConnections = (
  spaceId: string | null | undefined,
): Connection[] => {
  return useEncryptedLiveQuery(
    async () => {
      if (!spaceId) return [];
      return db.connections.where('spaceId').equals(spaceId).toArray();
    },
    [spaceId],
    [],
  );
};
