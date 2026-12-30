import { db } from '@/core/database/db';
import type { WriterNotebookPage } from '@/core/database/schema';
import { useKeyedEncryptedLiveQuery } from '@/shared/hooks/useKeyedEncryptedLiveQuery';

export const notebookKey = (
  spaceId: string | null | undefined,
  notebookId: string | null | undefined,
): string | null => (spaceId && notebookId ? `${spaceId}\u0000${notebookId}` : null);

export const useWriterNotebookPages = (
  spaceId: string | null | undefined,
  notebookId: string | null | undefined,
): WriterNotebookPage[] | undefined =>
  useKeyedEncryptedLiveQuery(
    notebookKey(spaceId, notebookId),
    async () => {
      if (!spaceId || !notebookId) return [];
      const notebook = await db.writerNotebooks.get(notebookId);
      if (notebook?.spaceId !== spaceId) return [];
      const rows = await db.writerNotebookPages.where('notebookId').equals(notebookId).toArray();
      return rows
        .filter((row) => row.spaceId === spaceId)
        .sort((left, right) => left.order - right.order || left.id.localeCompare(right.id));
    },
    [],
  );
