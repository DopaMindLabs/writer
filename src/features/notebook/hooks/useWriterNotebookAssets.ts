import { db } from '@/core/database/db';
import type { WriterNotebookAsset } from '@/core/database/schema';
import { useKeyedEncryptedLiveQuery } from '@/shared/hooks/useKeyedEncryptedLiveQuery';
import { notebookKey } from './useWriterNotebookPages';

export const useWriterNotebookAssets = (
  spaceId: string | null | undefined,
  notebookId: string | null | undefined,
): WriterNotebookAsset[] | undefined =>
  useKeyedEncryptedLiveQuery(
    notebookKey(spaceId, notebookId),
    async () => {
      if (!spaceId || !notebookId) return [];
      const notebook = await db.writerNotebooks.get(notebookId);
      if (notebook?.spaceId !== spaceId) return [];
      const rows = await db.writerNotebookAssets.where('notebookId').equals(notebookId).toArray();
      return rows.filter((row) => row.spaceId === spaceId);
    },
    [],
  );
