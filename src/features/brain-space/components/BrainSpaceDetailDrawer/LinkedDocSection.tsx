import { Button, cn, ExternalLinkIcon, Icon, Label, LinkIcon, Select } from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import type { Note, Doc } from '@/core/database/schema';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

interface LinkedDocSectionProps {
  note: Note;
  docs: Doc[];
  linkedDoc: Doc | undefined;
  onLinkDoc: (docId: string) => void;
  onOpenDoc: () => void;
}

export const LinkedDocSection = ({
  note,
  docs,
  linkedDoc,
  onLinkDoc,
  onOpenDoc,
}: LinkedDocSectionProps) => {
  const { t } = useTranslation('screens');
  return (
    <section className="mb-6">
      <Label
        htmlFor="drawer-doc-link"
        tone="ink3"
        weight="regular"
        className={cn(
          eyebrowRecipe({ tone: 'inherit' }),
          'mb-2 flex items-center gap-1.5',
        )}
      >
        <Icon icon={LinkIcon} size="xs" />
        {t('brainSpace.drawer.linkedDocLabel')}
      </Label>
      <div className="flex items-center gap-2">
        <Select
          id="drawer-doc-link"
          data-testid="brain-detail-drawer-linked-doc"
          value={note.linkedDocId ?? ''}
          onChange={(e) => { onLinkDoc(e.target.value); }}
          className="flex-1"
          options={[
            { value: '', label: t('brainSpace.drawer.noLinkedDoc') },
            ...docs.map((d) => ({
              value: d.id,
              label: d.name || t('brainSpace.drawer.untitledDoc'),
            })),
          ]}
        />
        {linkedDoc && (
          <Button
            data-testid="brain-detail-drawer-open"
            kind="secondary"
            onClick={onOpenDoc}
            className="gap-1.5 border-ink px-3 py-2 font-sans text-[12px]"
          >
            <Icon icon={ExternalLinkIcon} size="xs" />
            {t('brainSpace.drawer.openDoc')}
          </Button>
        )}
      </div>
    </section>
  );
};
