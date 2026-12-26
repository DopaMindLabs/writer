import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { IMAGE_ACCEPT_ATTR } from '@/features/brain-space/data/note-attachments';
import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';

interface ImageCardEmptyProps {
  note: Note;
  onAddImages: (files: File[]) => void;
}

export const ImageCardEmpty = ({ note, onAddImages }: ImageCardEmptyProps) => {
  const { t } = useTranslation('screens');
  return (
    <FileInputTrigger
      accept={IMAGE_ACCEPT_ATTR}
      multiple
      onPick={onAddImages}
      data-testid={`brain-note-${note.id}-image-dropzone-input`}
    >
      {(open) => (
        <ButtonBase
          onPointerDown={(e) => { e.stopPropagation(); }}
          onClick={(e) => {
            e.stopPropagation();
            open();
          }}
          data-no-drag
          data-testid={`brain-note-${note.id}-image-dropzone`}
          className="flex flex-1 flex-col items-center justify-center gap-1.5 border border-dashed border-rule bg-paper-2 py-6 text-ink-3 hover:border-ink hover:text-ink-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
        >
          <Icon icon="addImage" size="lg" />
          <span className="font-sans text-[12px]">
            {t('brainSpace.note.addPictureCta')}
          </span>
        </ButtonBase>
      )}
    </FileInputTrigger>
  );
};
