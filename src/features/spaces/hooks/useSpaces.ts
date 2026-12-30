import { db } from '@/core/database/db';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useSpaces = () => {
  return useEncryptedLiveQuery(
    () => db.spaces.orderBy('createdAt').reverse().toArray(),
    [],
    [],
  );
};
