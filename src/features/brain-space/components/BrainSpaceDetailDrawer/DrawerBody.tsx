import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/updateReplicatedRow';
import { deleteNoteWithCascade } from '@/core/database/seed';
import { useDocuments } from '@/features/documents/queries';
import { useConnectionsForNote } from '@/features/brain-space/hooks/useConnectionsForNote';
import { useNoteAttachments } from '@/features/brain-space/hooks/useNoteAttachments';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';
import { getNoteLayoutConfig } from '@/features/brain-space/data/note-types';
import type { Note, Connection } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';
import { DrawerHeader } from './DrawerHeader';
import { NoteBodySection } from './NoteBodySection';
import { AttachmentsSection } from './AttachmentsSection';
import { LinkedDocSection } from './LinkedDocSection';
import { ConnectionsSection } from './ConnectionsSection';
import { DrawerDeleteFooter } from '@dopamindlabs/writer-ui/DrawerDeleteFooter';
import { useTranslation } from 'react-i18next';

interface DrawerBodyProps {
  note: Note;
  spaceId: string;
  onFocusNote: (id: string) => void;
  onClose: () => void;
}

const useRelatedNotesById = (
  incoming: Connection[],
  outgoing: Connection[],
): Map<string, Note> => {
  const otherNoteIds = useMemo(() => {
    const ids = new Set<string>();
    for (const c of incoming) ids.add(c.fromNoteId);
    for (const c of outgoing) ids.add(c.toNoteId);
    return Array.from(ids);
  }, [incoming, outgoing]);

  const relatedNotes = useEncryptedLiveQuery(
    async () => {
      if (otherNoteIds.length === 0) return [];
      return db.notes.where('id').anyOf(otherNoteIds).toArray();
    },
    [otherNoteIds.join(',')],
    [],
  );

  return useMemo(() => {
    const m = new Map<string, Note>();
    for (const n of relatedNotes) m.set(n.id, n);
    return m;
  }, [relatedNotes]);
};

export const DrawerBody = ({ note, spaceId, onFocusNote, onClose }: DrawerBodyProps) => {
  const { t } = useTranslation('screens');
  const navigate = useNavigate();
  const docs = useDocuments(spaceId) ?? [];
  const { incoming, outgoing } = useConnectionsForNote(note.id);
  const relatedById = useRelatedNotesById(incoming, outgoing);
  const attachments = useNoteAttachments(note.id);
  const caps = getNoteLayoutConfig(note);

  const linkedDoc = note.linkedDocId
    ? docs.find((d) => d.id === note.linkedDocId)
    : undefined;

  const handleLinkDoc = async (docId: string) => {
    await updateReplicatedRow(db.notes, note.id, {
      linkedDocId: docId === '' ? undefined : docId,
    });
  };

  const handleDeleteConnection = async (connectionId: string) => {
    await db.connections.delete(connectionId);
  };

  const handleDeleteNote = async () => {
    await deleteNoteWithCascade(note.id);
    onClose();
  };

  const handleOpenDoc = () => {
    if (!note.linkedDocId) return;
    onClose();
    void navigate(routes.docWrite(spaceId, note.linkedDocId));
  };

  return (
    <>
      <DrawerHeader note={note} onClose={onClose} />

      <div className="flex-1 overflow-y-auto p-4">
        {caps.allowsText && <NoteBodySection note={note} />}

        {caps.allowsImages && (
          <AttachmentsSection note={note} attachments={attachments} />
        )}

        <LinkedDocSection
          note={note}
          docs={docs}
          linkedDoc={linkedDoc}
          onLinkDoc={(docId) => { void handleLinkDoc(docId); }}
          onOpenDoc={handleOpenDoc}
        />

        <ConnectionsSection
          incoming={incoming}
          outgoing={outgoing}
          relatedById={relatedById}
          onFocusNote={onFocusNote}
          onDeleteConnection={(id) => { void handleDeleteConnection(id); }}
        />
      </div>

      <DrawerDeleteFooter
        label={t('brainSpace.drawer.deleteNote')}
        testId="brain-detail-drawer-delete"
        onDelete={() => { void handleDeleteNote(); }}
      />
    </>
  );
};
