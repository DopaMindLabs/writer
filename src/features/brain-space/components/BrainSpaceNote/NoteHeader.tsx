import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { NOTE_KIND_LABEL } from '@/features/brain-space/data/note-kinds';
import { cn, ExternalLinkIcon, GlobeIcon, Icon, IconButton, Maximize2Icon } from '@dopamindlabs/writer-ui';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { NoteAddImageButton } from './NoteAddImageButton';

interface NoteHeaderProps {
  note: Note;
  dayChip: string;
  isSeedFetched: boolean;
  canAddImage: boolean;
  onAddImages: (files: File[]) => void;
  onOpenDetail: (e: React.MouseEvent) => void;
  onDocLinkClick: (e: React.MouseEvent) => void;
}

export const NoteHeader = ({
  note,
  dayChip,
  isSeedFetched,
  canAddImage,
  onAddImages,
  onOpenDetail,
  onDocLinkClick,
}: NoteHeaderProps) => {
  const { t } = useTranslation('screens');
  return (
    <div
      className={cn(
        eyebrowRecipe(),
        'flex items-center gap-1.5',
      )}
    >
      <span data-testid={`brain-note-${note.id}-kind`}>
        {NOTE_KIND_LABEL[note.kind]}
      </span>
      <span className="flex-1" />
      {canAddImage && <NoteAddImageButton note={note} onAddImages={onAddImages} />}
      {note.linkedDocId && (
        <IconButton
          icon={ExternalLinkIcon}
          label={t('brainSpace.note.openLinkedDoc')}
          title={t('brainSpace.note.openLinkedDoc')}
          onPointerDown={(e) => { e.stopPropagation(); }}
          onClick={onDocLinkClick}
          data-no-drag
          iconSize="xs"
          data-testid={`brain-note-${note.id}-doc-link`}
          className="h-4 w-4 hover:bg-paper-2"
        />
      )}
      {isSeedFetched && (
        <Icon
          icon={GlobeIcon}
          size="xs"
          className="text-ink-3"
          aria-label={t('brainSpace.note.fetchedContent')}
          data-testid={`brain-note-${note.id}-fetched-icon`}
        />
      )}
      <span data-testid={`brain-note-${note.id}-day-chip`}>{dayChip}</span>
      <IconButton
        icon={Maximize2Icon}
        label={t('brainSpace.note.openDetailsLabel')}
        title={t('brainSpace.note.openDetailsTitle')}
        onPointerDown={(e) => { e.stopPropagation(); }}
        onClick={onOpenDetail}
        data-no-drag
        iconSize="xs"
        data-testid={`brain-note-${note.id}-open-details`}
        className="ml-1 h-4 w-4 text-ink-3 opacity-0 hover:bg-paper-2 group-hover:opacity-100"
      />
    </div>
  );
};
