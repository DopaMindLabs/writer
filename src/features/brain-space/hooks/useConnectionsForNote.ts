import { db } from '@/core/database/db';
import type { Connection } from '@/core/database/schema';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export interface NoteConnections {
  incoming: Connection[];
  outgoing: Connection[];
}

const EMPTY_CONNECTIONS: NoteConnections = { incoming: [], outgoing: [] };

export const useConnectionsForNote = (
  noteId: string | null | undefined,
): NoteConnections => {
  return useEncryptedLiveQuery(
    async () => {
      if (!noteId) return EMPTY_CONNECTIONS;
      const [outgoing, incoming] = await Promise.all([
        db.connections.where('fromNoteId').equals(noteId).toArray(),
        db.connections.where('toNoteId').equals(noteId).toArray(),
      ]);
      return { incoming, outgoing };
    },
    [noteId],
    EMPTY_CONNECTIONS,
  );
};
