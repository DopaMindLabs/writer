import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { TextArea } from '@dopamindlabs/writer-ui/TextArea';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface NoteBodyProps {
  note: Note;
  editing: boolean;
  isSeedPrompt: boolean;
  draftBody: string;
  setDraftBody: (v: string) => void;
  onStartEdit: () => void;
  onCommit: () => void;
  onCancel: () => void;
}

export const NoteBody = ({
  note,
  editing,
  isSeedPrompt,
  draftBody,
  setDraftBody,
  onStartEdit,
  onCommit,
  onCancel,
}: NoteBodyProps) => {
  const { t } = useTranslation('screens');
  if (editing) {
    return (
      <TextArea
        variant="bare"
        autoFocus
        rows={undefined}
        value={draftBody}
        onChange={(e) => { setDraftBody(e.target.value); }}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onCancel();
        }}
        className={cn(
          'flex-1 resize-none font-serif text-[12px] leading-snug text-ink-2',
          isSeedPrompt && 'italic',
        )}
        data-no-drag
        data-testid={`brain-note-${note.id}-body-input`}
      />
    );
  }
  return (
    <div
      onPointerDown={(e) => { e.stopPropagation(); }}
      onClick={onStartEdit}
      data-no-drag
      data-testid={`brain-note-${note.id}-body`}
      className={cn(
        'flex-1 cursor-text whitespace-pre-wrap font-serif text-[12px] leading-snug text-ink-2',
        isSeedPrompt && 'italic',
        !note.body && !isSeedPrompt && 'text-ink-4',
      )}
    >
      {note.body || (isSeedPrompt ? '' : t('brainSpace.note.bodyEmpty'))}
    </div>
  );
};
