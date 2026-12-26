import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { useUI } from '@/core/state/ui';
import { useRevisions } from '@/features/revisions';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { RevisionRow } from './RevisionRow';

export const HistoryPane = ({ docId }: { docId: string }) => {
  const { t } = useTranslation('chrome');
  const revisions = useRevisions(docId);
  const setVersionModalOpen = useUI((s) => s.setVersionModalOpen);
  const setSaveVersionOpen = useUI((s) => s.setSaveVersionOpen);

  return (
    <div className="px-4 py-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Eyebrow>
          {t('inspector.history.title')} · {revisions.length}
        </Eyebrow>
        <Button
          kind="ghost"
          size="sm"
          data-testid="history-save-version"
          onClick={() => { setSaveVersionOpen(true); }}
        >
          {t('inspector.history.saveVersion')}
        </Button>
      </div>
      {revisions.length === 0 ? (
        <p className="font-serif text-[12px] italic text-ink-3">
          {t('inspector.history.empty')}
        </p>
      ) : (
        revisions.map((rev, i) => (
          <RevisionRow key={rev.id} revision={rev} isNewest={i === 0} />
        ))
      )}
      <Button
        kind="ghost"
        size="sm"
        data-testid="open-version-modal"
        onClick={() => { setVersionModalOpen(true); }}
        className="mt-3"
      >
        {t('inspector.history.full')}
        <Icon icon="forward" size="xs" />
      </Button>
    </div>
  );
};
