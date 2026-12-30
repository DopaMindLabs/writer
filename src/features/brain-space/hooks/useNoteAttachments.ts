import { db } from '@/core/database/db';
import type { NoteAttachment } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useNoteAttachments = (
  noteId: string | null | undefined,
): NoteAttachment[] => {
  return useEncryptedLiveQuery(
    async () => {
      if (!noteId) return [];
      return db.noteAttachments
        .where('[noteId+createdAt]')
        .between([noteId, -Infinity], [noteId, Infinity])
        .toArray();
    },
    [noteId],
    [],
  );
};

const EMPTY_ATTACHMENTS: NoteAttachment[] = [];

export const attachmentsForNote = (
  byNote: Map<string, NoteAttachment[]>,
  noteId: string,
): NoteAttachment[] => byNote.get(noteId) ?? EMPTY_ATTACHMENTS;
