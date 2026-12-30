import { useImageLabels } from '@/features/brain-space/components/useImageLabels';
import type { Note, NoteAttachment } from '@/core/database/schema';
import { ImageThumb } from '@dopamindlabs/writer-ui/ImageThumb';
import { NoteAddImageButton } from './NoteAddImageButton';

export const ImageCardExtras = ({
  note,
  extras,
  canAddImage,
  onAddImages,
  onRemove,
  onOpenImage,
}: {
  note: Note;
  extras: NoteAttachment[];
  canAddImage: boolean;
  onAddImages: (files: File[]) => void;
  onRemove: (id: string) => void;
  onOpenImage: (index: number) => void;
}) => {
  const { openLabel, removeLabel } = useImageLabels();
  if (extras.length === 0 && !canAddImage) return null;
  return (
    <div className="flex flex-wrap items-center gap-1">
      {extras.map((att, i) => (
        <ImageThumb
          key={att.id}
          blob={att.blob}
          name={att.name}
          openLabel={openLabel(att.name)}
          removeLabel={removeLabel(att.name)}
          size="sm"
          onOpen={() => { onOpenImage(i + 1); }}
          openTestId={`brain-note-${note.id}-image-${att.id}-open`}
          onRemove={() => { onRemove(att.id); }}
          removeTestId={`brain-note-${note.id}-image-${att.id}-remove`}
          data-testid={`brain-note-${note.id}-image-${att.id}`}
        />
      ))}
      {canAddImage && (
        <NoteAddImageButton note={note} onAddImages={onAddImages} />
      )}
    </div>
  );
};
