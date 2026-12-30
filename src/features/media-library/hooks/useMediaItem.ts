import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import type { MediaItem } from '@/core/database/schema';

/**
 * Live-queries a single media item by id. Mirrors `useMediaItems`: the Dexie
 * read is inlined (rather than reusing the `@/features/media-library/utils/media` facade) so this hook
 * stays free of the pdf.js engine the facade's validation path pulls in.
 *
 * Returns `undefined` while the query is in flight and `null` once it resolves
 * to a missing item — letting callers tell "still loading" from "gone".
 */
export const useMediaItem = (
  id: string | undefined,
  spaceId: string | undefined,
): MediaItem | null | undefined => {
  const item = useLiveQuery(async () => (id ? ((await db.media.get(id)) ?? null) : null), [id]);
  // Dexie retains the last result until the new query resolves on a route change.
  if (item && item.id !== id) return undefined;
  if (item && item.spaceId !== spaceId) return null;
  return item;
};
