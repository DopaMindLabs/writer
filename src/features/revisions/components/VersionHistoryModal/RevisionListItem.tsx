import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/replicatedRowUpdate';
import type { Revision } from '@/core/database/schema';
import { cn } from '@dopamindlabs/writer-ui/cn';
import {
  formatRevisionAge,
  formatRevisionSubtitle,
} from '@/features/revisions/utils/revisionDisplay';

interface RevisionListItemProps {
  revision: Revision;
  isNewest: boolean;
  selected: boolean;
  onSelect: () => void;
}

export const RevisionListItem = ({
  revision,
  isNewest,
  selected,
  onSelect,
}: RevisionListItemProps) => {
  const { t } = useTranslation('chrome');
  const togglePin = (): void => {
    void updateReplicatedRow(db.revisions, revision.id, { pinned: !revision.pinned });
  };
  return (
    <div
      className={cn(
        'flex items-center gap-2 border-b border-rule/60 px-3 py-2',
        selected && 'bg-paper-2',
      )}
    >
      <ButtonBase
        data-testid={`version-modal-item-${revision.id}`}
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="min-w-0 flex-1 text-left"
      >
        <div className="flex items-center gap-1.5 font-serif text-[12px] text-ink">
          <span className={cn(isNewest && 'font-medium')}>
            {formatRevisionAge(revision.createdAt, t)}
          </span>
          {isNewest && (
            <Eyebrow asChild tone="paper">
              <span className="bg-ink px-1">{t('inspector.history.now')}</span>
            </Eyebrow>
          )}
        </div>
        <div className="truncate font-serif text-[12px] italic text-ink-3">
          {formatRevisionSubtitle(revision, t)}
        </div>
      </ButtonBase>
      <IconButton
        icon="pin"
        label={t(revision.pinned ? 'versionModal.unpin' : 'versionModal.pin')}
        onClick={togglePin}
        className={cn('h-5 w-5', revision.pinned ? 'text-ink' : 'text-ink-3')}
      />
    </div>
  );
};
