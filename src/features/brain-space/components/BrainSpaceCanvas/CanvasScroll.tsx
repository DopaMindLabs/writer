import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';
import { attachmentsForNote } from '@/features/brain-space/hooks/useNoteAttachments';
import { BrainSpaceNote } from '@/features/brain-space/components/BrainSpaceNote';
import type { Note, Connection, NoteAttachment } from '@/core/database/schema';
import type { ContentExtent } from './BrainSpaceCanvas.types';
import { ConnectionsLayer } from './ConnectionsLayer';

interface CanvasScrollProps {
  spaceId: string;
  notes: Note[];
  connections: Connection[];
  notesById: Map<string, Note>;
  attachmentsByNote: Map<string, NoteAttachment[]>;
  focusedNoteId: string | null;
  pendingFrom: string | null;
  extent: ContentExtent;
  scrollRef: RefObject<HTMLDivElement | null>;
  onPick: (id: string, e: ReactPointerEvent<HTMLDivElement>) => void;
}

export const CanvasScroll = ({
  spaceId,
  notes,
  connections,
  notesById,
  attachmentsByNote,
  focusedNoteId,
  pendingFrom,
  extent,
  scrollRef,
  onPick,
}: CanvasScrollProps) => (
  <div
    ref={scrollRef}
    data-testid="brain-canvas-scroll"
    className="absolute inset-0 overflow-auto"
  >
    <div
      data-testid="brain-canvas-content"
      className="relative min-h-full min-w-full"
      style={{
        width: extent.width,
        height: extent.height,
        backgroundImage:
          'radial-gradient(circle at 1px 1px, var(--rule) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <ConnectionsLayer
        connections={connections}
        notesById={notesById}
        extent={extent}
      />

      {notes.map((n) => (
        <BrainSpaceNote
          key={n.id}
          note={n}
          spaceId={spaceId}
          selected={focusedNoteId === n.id}
          pending={pendingFrom === n.id}
          attachments={attachmentsForNote(attachmentsByNote, n.id)}
          onPick={(e) => { onPick(n.id, e); }}
        />
      ))}
    </div>
  </div>
);
