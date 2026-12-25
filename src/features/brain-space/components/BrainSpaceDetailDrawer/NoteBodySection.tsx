import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/replicatedRowUpdate';
import { NoteState, type Note } from '@/core/database/schema';
import { TextArea } from '@dopamindlabs/writer-ui/TextArea';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

export const NoteBodySection = ({ note }: { note: Note }) => {
  const { t } = useTranslation('screens');
  const [draftBody, setDraftBody] = useState(note.body);

  useEffect(() => {
    setDraftBody(note.body);
  }, [note.id, note.body]);

  const commitBody = async () => {
    if (draftBody !== note.body) {
      await updateReplicatedRow(db.notes, note.id, {
        body: draftBody,
        state: NoteState.User,
      });
    }
  };

  return (
    <section className="mb-6">
      <Label
        htmlFor="drawer-body"
        tone="ink3"
        weight="regular"
        className={cn(eyebrowRecipe({ tone: 'inherit' }), 'mb-2 block')}
      >
        {t('brainSpace.drawer.bodyLabel')}
      </Label>
      <TextArea
        id="drawer-body"
        data-testid="brain-detail-drawer-body"
        value={draftBody}
        onChange={(e) => { setDraftBody(e.target.value); }}
        onBlur={() => { void commitBody(); }}
        placeholder={t('brainSpace.drawer.bodyPlaceholder')}
        className="min-h-[160px] leading-relaxed"
      />
    </section>
  );
};
