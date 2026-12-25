import type { Note, NoteAttachment } from '@/core/database/schema';
import { ImageCardPrimary } from './ImageCardPrimary';
import { ImageCardExtras } from './ImageCardExtras';

interface ImageCardFilledProps {
  note: Note;
  attachments: NoteAttachment[];
  canAddImage: boolean;
  onAddImages: (files: File[]) => void;
  onRemove: (id: string) => void;
  onOpenImage: (index: number) => void;
}

export const ImageCardFilled = ({
  note,
  attachments,
  canAddImage,
  onAddImages,
  onRemove,
  onOpenImage,
}: ImageCardFilledProps) => {
  const primary = attachments.at(0);
  return (
    <div
      data-no-drag
      onPointerDown={(e) => { e.stopPropagation(); }}
      data-testid={`brain-note-${note.id}-image-card`}
      className="flex flex-1 flex-col gap-1"
    >
      {primary && (
        <ImageCardPrimary
          note={note}
          attachment={primary}
          onRemove={onRemove}
          onOpenImage={onOpenImage}
        />
      )}
      <ImageCardExtras
        note={note}
        extras={attachments.slice(1)}
        canAddImage={canAddImage}
        onAddImages={onAddImages}
        onRemove={onRemove}
        onOpenImage={onOpenImage}
      />
    </div>
  );
};
