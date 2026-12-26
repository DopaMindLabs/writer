import { db } from '@/core/database/db';
import type { Section } from '@/core/database/schema';
import { useKeyedEncryptedLiveQuery } from '@/shared/hooks/useKeyedEncryptedLiveQuery';

export const useSections = (
  spaceId: string | null | undefined,
): Section[] | undefined =>
  useKeyedEncryptedLiveQuery(
    spaceId,
    // Read through the wrapped query path and sort in memory: a cursor read
    // (`sortBy`) bypasses the encryption middleware and would leak rows sealed
    // under a key this device does not hold, raw, into the section tree.
    async (id) =>
      (await db.sections.where('spaceId').equals(id).toArray()).sort(
        (a, b) => a.order - b.order,
      ),
    [],
  );
