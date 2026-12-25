import type { Ref } from 'react';
import { BrainSpacePdfSource } from '@/features/brain-space/components/BrainSpacePdfSource';
import { NoteKind, type Note, type NoteAttachment } from '@/core/database/schema';
import { deleteNoteAttachment } from '@/features/brain-space/services/note-attachments';
import { useNoteView } from './useNoteView';
import { useNoteEditing } from './useNoteEditing';
import { useNoteDrag } from './useNoteDrag';
import { useNoteActions } from './useNoteActions';
import { NoteShell } from './NoteShell';
import { NoteHeader } from './NoteHeader';
import { NoteCardContent } from './NoteCardContent';
import { NoteFooter } from './NoteFooter';

interface NoteCardProps {
  note: Note;
  view: ReturnType<typeof useNoteView>;
  editing: ReturnType<typeof useNoteEditing>;
  dragState: ReturnType<typeof useNoteDrag>;
  actions: ReturnType<typeof useNoteActions>;
  attachments: NoteAttachment[];
  selected: boolean;
  pending: boolean;
  divRef: Ref<HTMLDivElement>;
  onAddImages: (files: File[]) => void;
  onOpenImage: (index: number) => void;
}

export const NoteCard = ({
  note,
  view,
  editing,
  dragState,
  actions,
  attachments,
  selected,
  pending,
  divRef,
  onAddImages,
  onOpenImage,
}: NoteCardProps) => (
  <NoteShell
    divRef={divRef}
    note={note}
    selected={selected}
    pending={pending}
    isSeed={view.isSeed}
    dragState={dragState}
    onContextMenu={actions.onContextMenu}
  >
    <NoteHeader
      note={note}
      dayChip={view.dayChip}
      isSeedFetched={view.isSeedFetched}
      canAddImage={view.canAddImage && !view.caps.imageFirst}
      onAddImages={onAddImages}
      onOpenDetail={actions.onOpenDetail}
      onDocLinkClick={actions.onDocLinkClick}
    />
    {(note.kind === NoteKind.Pdf || note.mediaId) && (
      <BrainSpacePdfSource spaceId={note.spaceId} mediaId={note.mediaId} />
    )}
    <NoteCardContent
      note={note}
      caps={view.caps}
      isSeedPrompt={view.isSeedPrompt}
      editing={editing}
      attachments={attachments}
      canAddImage={view.canAddImage}
      onAddImages={onAddImages}
      onRemoveImage={(id) => { void deleteNoteAttachment(id); }}
      onOpenImage={onOpenImage}
    />
    <NoteFooter
      note={note}
      menu={actions.menu}
      onResizePointerDown={dragState.onResizePointerDown}
      onDelete={() => { void actions.onDeleteFromMenu(); }}
      onCloseMenu={() => { actions.setMenu(null); }}
    />
  </NoteShell>
);
