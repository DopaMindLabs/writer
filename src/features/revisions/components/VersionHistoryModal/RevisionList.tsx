import { useTranslation } from 'react-i18next';
import type { Revision } from '@/core/database/schema';
import { RevisionListItem } from './RevisionListItem';

interface RevisionListProps {
  revisions: Revision[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export const RevisionList = ({ revisions, selectedId, onSelect }: RevisionListProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      data-testid="version-modal-list"
      className="w-56 shrink-0 overflow-auto border-r border-rule"
      aria-label={t('versionModal.listLabel')}
    >
      {revisions.length === 0 ? (
        <p className="px-4 py-3 font-serif text-[12px] italic text-ink-3">
          {t('versionModal.empty')}
        </p>
      ) : (
        revisions.map((rev, i) => (
          <RevisionListItem
            key={rev.id}
            revision={rev}
            isNewest={i === 0}
            selected={rev.id === selectedId}
            onSelect={() => { onSelect(rev.id); }}
          />
        ))
      )}
    </div>
  );
};
