import { useTranslation } from 'react-i18next';
import { ImageThumb } from '@/components/ui/ImageThumb';
import { NOTE_KIND_LABEL } from '@/data/note-kinds';
import { NoteState, type Note, type NoteAttachment } from '@/db/schema';
import { useMediaItem } from '@/hooks/useMediaItem';
import { cn } from '@/lib/utils';

interface BrainSpaceCardProps {
  note: Note;
  attachments: NoteAttachment[];
  onOpen: () => void;
}

/** One note in the phone column. The whole card opens it for reading and editing. */
export const BrainSpaceCard = ({ note, attachments, onOpen }: BrainSpaceCardProps) => {
  const { t } = useTranslation('screens');
  const pdf = useMediaItem(note.mediaId, note.spaceId);
  const isPrompt = note.state === NoteState.SeedPrompt;
  const isEmpty = !note.title && !note.body && !pdf && attachments.length === 0;
  return (
    <button
      type="button"
      data-testid={`brain-card-${note.id}`}
      onClick={onOpen}
      className="flex w-full flex-col gap-1.5 border border-rule bg-paper p-4 text-left active:border-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
    >
      <span className="text-[13px] text-ink-3">{NOTE_KIND_LABEL[note.kind]}</span>
      {note.title && <span className="font-serif text-[17px] font-medium leading-snug">{note.title}</span>}
      {note.body && (
        <span
          className={cn(
            'line-clamp-6 whitespace-pre-wrap break-words font-serif text-[17px] leading-snug text-ink-2',
            isPrompt && 'italic',
          )}
        >
          {note.body}
        </span>
      )}
      {pdf && <span className="truncate text-[14px] text-ink-2">{pdf.name}</span>}
      {isEmpty && <span className="font-serif text-[17px] text-ink-4">{t('brainSpace.note.bodyEmpty')}</span>}
      {attachments.length > 0 && (
        <span className="flex flex-wrap gap-2 pt-1">
          {attachments.map((image) => (
            <ImageThumb key={image.id} blob={image.blob} name={image.name} size="md" />
          ))}
        </span>
      )}
    </button>
  );
};
