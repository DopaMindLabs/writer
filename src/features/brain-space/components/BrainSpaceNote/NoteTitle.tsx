import { Icon } from '@dopamindlabs/writer-ui/icon';
import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { TextField } from '@dopamindlabs/writer-ui/TextField';

interface NoteTitleProps {
  note: Note;
  editing: boolean;
  draftTitle: string;
  setDraftTitle: (v: string) => void;
  onStartEdit: () => void;
  onCommit: () => void;
  onCancel: () => void;
}

export const NoteTitle = ({
  note,
  editing,
  draftTitle,
  setDraftTitle,
  onStartEdit,
  onCommit,
  onCancel,
}: NoteTitleProps) => {
  const { t } = useTranslation('screens');
  if (editing) {
    return (
      <TextField
        variant="bare"
        autoFocus
        value={draftTitle}
        onChange={(e) => { setDraftTitle(e.target.value); }}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          if (e.key === 'Escape') onCancel();
        }}
        placeholder={t('brainSpace.note.titlePlaceholder')}
        className="font-serif text-[13px] font-medium"
        data-no-drag
        data-testid={`brain-note-${note.id}-title-input`}
      />
    );
  }
  if (note.title) {
    return (
      <div
        onPointerDown={(e) => { e.stopPropagation(); }}
        onClick={onStartEdit}
        data-no-drag
        data-testid={`brain-note-${note.id}-title`}
        className="cursor-text font-serif text-[13px] font-medium text-ink"
      >
        {note.title}
      </div>
    );
  }
  return (
    <ButtonBase
      onPointerDown={(e) => { e.stopPropagation(); }}
      onClick={onStartEdit}
      data-no-drag
      data-testid={`brain-note-${note.id}-add-title`}
      className="inline-flex items-center gap-1 self-start font-sans text-[12px] text-ink-3 opacity-0 hover:text-ink-2 group-hover:opacity-100"
    >
      <Icon icon="add" size="xs" />
      {t('brainSpace.note.addTitleCta')}
    </ButtonBase>
  );
};
