import { db } from '@/core/database/db';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useSpace = (id: string | null | undefined) => {
  return useEncryptedLiveQuery(
    () => (id ? db.spaces.get(id) : undefined),
    [id],
    undefined,
  );
};
