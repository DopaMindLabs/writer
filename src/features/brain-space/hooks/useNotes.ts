import { db } from '@/core/database/db';
import type { Note } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useNotes = (spaceId: string | null | undefined): Note[] => {
  return useEncryptedLiveQuery(
    async () => {
      if (!spaceId) return [];
      return db.notes.where('spaceId').equals(spaceId).toArray();
    },
    [spaceId],
    [],
  );
};
