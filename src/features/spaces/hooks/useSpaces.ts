import { db } from '@/core/database/db';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useSpaces = () => {
  return useEncryptedLiveQuery(
    () => db.spaces.orderBy('createdAt').reverse().toArray(),
    [],
    [],
  );
};

export const useSpace = (id: string | null | undefined) => {
  return useEncryptedLiveQuery(
    () => (id ? db.spaces.get(id) : undefined),
    [id],
    undefined,
  );
};
