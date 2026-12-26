import type { NoteCardContentProps } from './BrainSpaceNote.types';
import { ImageCardEmpty } from './ImageCardEmpty';
import { ImageCardFilled } from './ImageCardFilled';
import { NoteTitle } from './NoteTitle';

export const ImageCardContent = ({
  note,
  editing,
  attachments,
  canAddImage,
  onAddImages,
  onRemoveImage,
  onOpenImage,
}: NoteCardContentProps) => (
  <>
    {attachments.length === 0 ? (
      <ImageCardEmpty note={note} onAddImages={onAddImages} />
    ) : (
      <ImageCardFilled
        note={note}
        attachments={attachments}
        canAddImage={canAddImage}
        onAddImages={onAddImages}
        onRemove={onRemoveImage}
        onOpenImage={onOpenImage}
      />
    )}
    <NoteTitle
      note={note}
      editing={editing.editing === 'title'}
      draftTitle={editing.draftTitle}
      setDraftTitle={editing.setDraftTitle}
      onStartEdit={() => { editing.setEditing('title'); }}
      onCommit={() => { void editing.commitTitle(); }}
      onCancel={() => {
        editing.setDraftTitle(note.title ?? '');
        editing.setEditing('none');
      }}
    />
  </>
);
