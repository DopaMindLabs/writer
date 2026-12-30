import { db } from '@/core/database/db';
import type { NoteAttachment } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useNoteAttachmentsBySpace = (
  spaceId: string | null | undefined,
): Map<string, NoteAttachment[]> => {
  return useEncryptedLiveQuery(
    async () => {
      const byNote = new Map<string, NoteAttachment[]>();
      if (!spaceId) return byNote;
      const rows = await db.noteAttachments
        .where('spaceId')
        .equals(spaceId)
        .toArray();
      for (const row of rows) {
        const list = byNote.get(row.noteId);
        if (list) list.push(row);
        else byNote.set(row.noteId, [row]);
      }
      for (const list of byNote.values()) {
        list.sort((a, b) => a.createdAt - b.createdAt);
      }
      return byNote;
    },
    [spaceId],
    new Map<string, NoteAttachment[]>(),
  );
};
