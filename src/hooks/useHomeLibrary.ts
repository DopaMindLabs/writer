import { db } from '@/db/db';
import type { Doc } from '@/db/schema';
import { useEncryptedLiveQuery } from './useEncryptedLiveQuery';

export interface HomeLibrary {
  /** The document edited last, across every space. */
  latest: Doc | undefined;
  /** Documents per space id. */
  counts: Record<string, number>;
}

const EMPTY: HomeLibrary = { latest: undefined, counts: {} };

/** What Home needs from the library: where writing stopped, and how big each space is. */
export const useHomeLibrary = (): HomeLibrary =>
  useEncryptedLiveQuery(
    async () => {
      const docs = await db.docs.toArray();
      return docs.reduce<HomeLibrary>((library, doc) => ({
        latest: !library.latest || doc.updatedAt > library.latest.updatedAt ? doc : library.latest,
        counts: { ...library.counts, [doc.spaceId]: (library.counts[doc.spaceId] ?? 0) + 1 },
      }), EMPTY);
    },
    [],
    EMPTY,
  );
