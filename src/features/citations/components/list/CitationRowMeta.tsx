import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';

export const CitationRowMeta = ({
  citation: c,
  isCompact,
  rowTestId,
}: {
  citation: Citation;
  isCompact: boolean;
  rowTestId: string;
}) => {
  const { t } = useTranslation('screens');
  return (
    <>
      {!isCompact && (
        <span
          className={cn(eyebrowRecipe({ size: 9 }), 'hidden md:inline')}
          data-testid={`${rowTestId}-type`}
        >
          {c.type}
        </span>
      )}
      {!isCompact && (
        <span
          className="hidden text-right font-mono text-[11px] text-ink md:inline"
          data-testid={`${rowTestId}-used`}
        >
          {c.useCount > 0 ? `${String(c.useCount)}×` : '—'}
        </span>
      )}
      <div
        className={cn(
          eyebrowRecipe(),
          'flex flex-wrap items-center gap-2 md:hidden',
        )}
      >
        <span>{c.key}</span>
        <span className="text-ink-4">·</span>
        <span>{c.year > 0 ? c.year : '—'}</span>
        <span className="text-ink-4">·</span>
        <span>{c.type}</span>
        <span className="text-ink-4">·</span>
        <span>
          {c.useCount > 0
            ? t('citations.row.usedCount', { count: c.useCount })
            : t('citations.row.unused')}
        </span>
      </div>
    </>
  );
};
