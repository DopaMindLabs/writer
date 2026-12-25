import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { IMAGE_ACCEPT_ATTR } from '@/features/brain-space/data/note-attachments';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';

interface NoteAddImageButtonProps {
  note: Note;
  onAddImages: (files: File[]) => void;
}

export const NoteAddImageButton = ({ note, onAddImages }: NoteAddImageButtonProps) => {
  const { t } = useTranslation('screens');
  return (
    <FileInputTrigger
      accept={IMAGE_ACCEPT_ATTR}
      multiple
      onPick={onAddImages}
      data-testid={`brain-note-${note.id}-image-input`}
    >
      {(open) => (
        <IconButton
          icon="addImage"
          label={t('brainSpace.note.addPicture')}
          onPointerDown={(e) => { e.stopPropagation(); }}
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          data-no-drag
          iconSize="xs"
          data-testid={`brain-note-${note.id}-add-image`}
          className="h-4 w-4 text-ink-3 opacity-0 hover:bg-paper-2 group-hover:opacity-100"
        />
      )}
    </FileInputTrigger>
  );
};
