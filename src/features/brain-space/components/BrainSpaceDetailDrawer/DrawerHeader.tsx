import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/updateReplicatedRow';
import { NOTE_KIND_LABEL } from '@/features/brain-space/data/noteKindLabel';
import { NoteState, type Note } from '@/core/database/schema';
import { TextField } from '@dopamindlabs/writer-ui/TextField';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const DrawerHeader = ({
  note,
  onClose,
}: {
  note: Note;
  onClose: () => void;
}) => {
  const { t } = useTranslation('screens');
  const [draftTitle, setDraftTitle] = useState(note.title ?? '');

  useEffect(() => {
    setDraftTitle(note.title ?? '');
  }, [note.id, note.title]);

  const commitTitle = async () => {
    const next = draftTitle.trim() || undefined;
    if (next !== note.title) {
      await updateReplicatedRow(db.notes, note.id, {
        title: next,
        state: NoteState.User,
      });
    }
  };

  return (
    <header className="flex items-start justify-between border-b border-rule p-4">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Eyebrow asChild>
          <span>{NOTE_KIND_LABEL[note.kind]}</span>
        </Eyebrow>
        <TextField
          data-testid="brain-detail-drawer-title"
          variant="bare"
          value={draftTitle}
          onChange={(e) => { setDraftTitle(e.target.value); }}
          onBlur={() => { void commitTitle(); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          }}
          placeholder={t('brainSpace.drawer.untitledPlaceholder')}
          className="font-serif text-xl"
          aria-label={t('brainSpace.drawer.titleAriaLabel')}
        />
      </div>
      <IconButton
        data-testid="brain-detail-drawer-close"
        icon="close"
        label={t('brainSpace.drawer.closeAriaLabel')}
        buttonSize="sm"
        iconSize="sm"
        onClick={onClose}
        className="ml-2 text-ink-3"
      />
    </header>
  );
};
