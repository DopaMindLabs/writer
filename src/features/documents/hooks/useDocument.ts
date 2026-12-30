import { db } from '@/core/database/db';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useDocument = (docId: string | null | undefined) =>
  useEncryptedLiveQuery(
    () => (docId ? db.docs.get(docId) : undefined),
    [docId],
    undefined,
  );
