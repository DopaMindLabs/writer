import { db } from '@/core/database/db';
import type { Doc } from '@/core/database/schema';
import { useKeyedEncryptedLiveQuery } from '@/shared/hooks/useKeyedEncryptedLiveQuery';

export const useDocuments = (
  spaceId: string | null | undefined,
): Doc[] | undefined =>
  useKeyedEncryptedLiveQuery(
    spaceId,
    (id) => db.docs.where('spaceId').equals(id).toArray(),
    [],
  );
