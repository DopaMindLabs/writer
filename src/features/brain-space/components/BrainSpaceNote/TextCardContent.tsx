import { useImageLabels } from '@/features/brain-space/components/useImageLabels';
import type { NoteCardContentProps } from './BrainSpaceNote.types';
import { NoteContent } from './NoteContent';
import { ImageStrip } from '@dopamindlabs/writer-ui/ImageStrip';

export const TextCardContent = ({
  note,
  caps,
  isSeedPrompt,
  editing,
  attachments,
  onRemoveImage,
  onOpenImage,
}: NoteCardContentProps) => {
  const { openLabel, removeLabel } = useImageLabels();
  return (
    <>
      <NoteContent
        note={note}
        isSeedPrompt={isSeedPrompt}
        editing={editing.editing}
        setEditing={editing.setEditing}
        draftTitle={editing.draftTitle}
        setDraftTitle={editing.setDraftTitle}
        commitTitle={() => { void editing.commitTitle(); }}
        draftBody={editing.draftBody}
        setDraftBody={editing.setDraftBody}
        commitBody={() => { void editing.commitBody(); }}
      />
      {caps.allowsImages && (
        <ImageStrip
          openLabel={openLabel}
          removeLabel={removeLabel}
          testId={`brain-note-${note.id}`}
          attachments={attachments}
          onRemove={onRemoveImage}
          onOpenImage={onOpenImage}
        />
      )}
    </>
  );
};
