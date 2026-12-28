import { useImageLabels } from '@/features/brain-space/components/useImageLabels';
import { deleteNoteAttachment } from '@/features/brain-space/services/note-attachments';
import type { NoteAttachment } from '@/core/database/schema';
import { ImageThumb } from '@dopamindlabs/writer-ui/ImageThumb';

interface AttachmentsGridProps {
  attachments: NoteAttachment[];
  onOpenImage: (index: number) => void;
}

export const AttachmentsGrid = ({ attachments, onOpenImage }: AttachmentsGridProps) => {
  const { openLabel, removeLabel } = useImageLabels();
  if (attachments.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-2">
      {attachments.map((att, i) => (
        <ImageThumb
          key={att.id}
          blob={att.blob}
          name={att.name}
          openLabel={openLabel(att.name)}
          removeLabel={removeLabel(att.name)}
          size="md"
          onOpen={() => { onOpenImage(i); }}
          openTestId={`brain-detail-drawer-attachments-image-${att.id}-open`}
          onRemove={() => { void deleteNoteAttachment(att.id); }}
          removeTestId={`brain-detail-drawer-attachments-image-${att.id}-remove`}
          data-testid={`brain-detail-drawer-attachments-image-${att.id}`}
        />
      ))}
    </div>
  );
};
