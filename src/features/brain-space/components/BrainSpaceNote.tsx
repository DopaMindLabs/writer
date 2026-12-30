import { useImageLabels } from './useImageLabels';
import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { Note, NoteAttachment } from '@/core/database/schema';
import { addNoteImages } from '@/features/brain-space/services/note-attachments';
import { ImageLightbox, type LightboxImage } from '@dopamindlabs/writer-ui/ImageLightbox';
import { useNoteEditing } from './BrainSpaceNote/useNoteEditing';
import { useNoteDrag } from './BrainSpaceNote/useNoteDrag';
import { useNoteActions } from './BrainSpaceNote/useNoteActions';
import { useNoteView } from './BrainSpaceNote/useNoteView';
import { NoteCard } from './BrainSpaceNote/NoteCard';

interface BrainSpaceNoteProps {
  note: Note;
  spaceId: string;
  selected: boolean;
  pending: boolean;
  attachments: NoteAttachment[];
  onPick: (e: ReactPointerEvent<HTMLDivElement>) => void;
}

export const BrainSpaceNote = ({
  note,
  spaceId,
  selected,
  pending,
  attachments,
  onPick,
}: BrainSpaceNoteProps) => {
  const { preview } = useImageLabels();
  const ref = useRef<HTMLDivElement>(null);
  const editing = useNoteEditing(note);
  const dragState = useNoteDrag(note, editing.editing, onPick);
  const actions = useNoteActions(note, spaceId);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const view = useNoteView(note, attachments.length);

  const lightboxImages = useMemo<LightboxImage[]>(
    () => attachments.map((a) => ({ blob: a.blob, name: a.name })),
    [attachments],
  );

  return (
    <>
      <NoteCard
        note={note}
        view={view}
        editing={editing}
        dragState={dragState}
        actions={actions}
        attachments={attachments}
        selected={selected}
        pending={pending}
        divRef={ref}
        onAddImages={(files) => { void addNoteImages(note, files); }}
        onOpenImage={setLightboxIndex}
      />
      <ImageLightbox
        {...preview}
        images={lightboxImages}
        index={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onOpenChange={(o) => { if (!o) setLightboxIndex(null); }}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
};
