import { db } from '@/core/database/db';
import type { Revision } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useRevisions = (
  docId: string | null | undefined,
): Revision[] => {
  return useEncryptedLiveQuery(
    async () => {
      if (!docId) return [];
      const rows = await db.revisions.where('docId').equals(docId).toArray();
      return rows.sort((a, b) => b.createdAt - a.createdAt);
    },
    [docId],
    [],
  );
};
