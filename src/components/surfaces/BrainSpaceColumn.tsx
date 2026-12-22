import type { Note, NoteAttachment } from '@/db/schema';
import { attachmentsForNote } from '@/hooks/useNoteAttachments';
import { BrainSpaceCard } from './BrainSpaceCard';

interface BrainSpaceColumnProps {
  notes: Note[];
  attachmentsByNote: Map<string, NoteAttachment[]>;
  onOpen: (noteId: string) => void;
}

/** The phone's brain space: newest first in one readable column, with no canvas to pan. */
export const BrainSpaceColumn = ({ notes, attachmentsByNote, onOpen }: BrainSpaceColumnProps) => (
  <ul
    data-testid="brain-column"
    className="absolute inset-0 flex flex-col gap-3 overflow-y-auto bg-paper-2 p-4 pb-24"
  >
    {[...notes]
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((note) => (
        <li key={note.id}>
          <BrainSpaceCard
            note={note}
            attachments={attachmentsForNote(attachmentsByNote, note.id)}
            onOpen={() => { onOpen(note.id); }}
          />
        </li>
      ))}
  </ul>
);
