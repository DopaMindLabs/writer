import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';
import type { Note, NoteAttachment } from '@/core/database/schema';
import { useObjectUrl } from '@dopamindlabs/writer-ui/useObjectUrl';
import { IconButton } from '@dopamindlabs/writer-ui/icon';

export const ImageCardPrimary = ({
  note,
  attachment,
  onRemove,
  onOpenImage,
}: {
  note: Note;
  attachment: NoteAttachment;
  onRemove: (id: string) => void;
  onOpenImage: (index: number) => void;
}) => {
  const { t } = useTranslation('screens');
  const url = useObjectUrl(attachment.blob);
  return (
    <div className="group/primary relative flex min-h-0 flex-1 items-center justify-center bg-paper-2">
      {url ? (
        <ButtonBase
          onClick={() => { onOpenImage(0); }}
          aria-label={t('brainSpace.note.viewImage', { name: attachment.name })}
          data-testid={`brain-note-${note.id}-image-primary`}
          className="flex h-full w-full cursor-zoom-in items-center justify-center focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
        >
          <img
            src={url}
            alt={attachment.name}
            className="max-h-[280px] w-full object-contain"
          />
        </ButtonBase>
      ) : null}
      <IconButton
        icon="remove"
        label={t('brainSpace.note.removeImage', { name: attachment.name })}
        buttonSize="sm"
        iconSize="xs"
        onClick={() => { onRemove(attachment.id); }}
        data-testid={`brain-note-${note.id}-image-${attachment.id}-remove`}
        className="absolute right-0 top-0 h-5 w-5 bg-paper/80 text-ink-3 opacity-0 hover:bg-paper hover:text-ink group-hover/primary:opacity-100 focus-visible:opacity-100"
      />
    </div>
  );
};
