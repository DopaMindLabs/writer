import type { Citation } from '@/core/database/schema';
import { listCitations } from '@/features/citations/repositories/citationQueries';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useCitations = (
  spaceId: string | null | undefined,
): Citation[] =>
  useEncryptedLiveQuery(
    () => spaceId ? listCitations(spaceId) : [],
    [spaceId],
    [],
  );
