import { db } from '@/core/database/db';
import type { WriterNotebook } from '@/core/database/schema';
import { useKeyedEncryptedLiveQuery } from '@/shared/hooks/useKeyedEncryptedLiveQuery';

export const useWriterNotebooks = (
  spaceId: string | null | undefined,
): WriterNotebook[] | undefined =>
  useKeyedEncryptedLiveQuery(
    spaceId,
    (id) => db.writerNotebooks.where('spaceId').equals(id).toArray(),
    [],
  );
