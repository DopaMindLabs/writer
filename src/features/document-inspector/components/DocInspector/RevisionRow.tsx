import { useTranslation } from 'react-i18next';
import { formatRevisionAge, formatRevisionSubtitle } from '@/features/revisions';
import type { Revision } from '@/core/database/schema';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { RevisionRowActions } from './RevisionRowActions';

export const RevisionRow = ({
  revision,
  isNewest,
}: {
  revision: Revision;
  isNewest: boolean;
}) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      data-testid={`revision-row-${revision.id}`}
      className="group flex items-center gap-2 border-b border-rule/60 py-2"
    >
      <span
        className={cn(
          'h-2 w-2 shrink-0 border border-ink',
          revision.pinned ? 'bg-ink' : 'bg-transparent',
        )}
        aria-hidden
      />
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            'font-serif text-[12px] text-ink',
            isNewest && 'font-medium',
          )}
        >
          {formatRevisionAge(revision.createdAt, t)}
        </div>
        <div className="truncate font-serif text-[11px] italic text-ink-3">
          {formatRevisionSubtitle(revision, t)}
        </div>
      </div>
      {isNewest && (
        <Eyebrow asChild size={9} tone="paper">
          <span className="bg-ink px-1.5 py-px">
            {t('inspector.history.now')}
          </span>
        </Eyebrow>
      )}
      <RevisionRowActions revision={revision} />
    </div>
  );
};
