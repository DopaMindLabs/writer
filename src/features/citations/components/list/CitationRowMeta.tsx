import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';

export const CitationRowMeta = ({
  citation,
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
          className={cn(eyebrowRecipe(), 'hidden md:inline')}
          data-testid={`${rowTestId}-type`}
        >
          {t(`citations.types.${citation.type}`)}
        </span>
      )}
      {!isCompact && (
        <span
          className="hidden text-right font-sans text-[12px] text-ink md:inline"
          data-testid={`${rowTestId}-used`}
        >
          {citation.useCount > 0 ? `${String(citation.useCount)}×` : '—'}
        </span>
      )}
      <div
        className={cn(
          eyebrowRecipe(),
          'flex flex-wrap items-center gap-2 md:hidden',
        )}
      >
        <span>{citation.key}</span>
        <span className="text-ink-3">·</span>
        <span>{citation.year > 0 ? citation.year : '—'}</span>
        <span className="text-ink-3">·</span>
        <span>{t(`citations.types.${citation.type}`)}</span>
        <span className="text-ink-3">·</span>
        <span>
          {citation.useCount > 0
            ? t('citations.row.usedCount', { count: citation.useCount })
            : t('citations.row.unused')}
        </span>
      </div>
    </>
  );
};
