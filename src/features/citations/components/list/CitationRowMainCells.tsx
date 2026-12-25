import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';

export const CitationRowMainCells = ({
  citation: c,
  isCompact,
  rowTestId,
}: {
  citation: Citation;
  isCompact: boolean;
  rowTestId: string;
}) => {
  const { t } = useTranslation('screens');
  const displayTitle =
    c.title === '(untitled)' ? t('citations.edit.untitled') : c.title;
  const displayAuthors =
    c.authors === '(unknown)' ? t('citations.unknownAuthor') : c.authors;
  return (
    <>
      {!isCompact && (
        <span
          className="hidden truncate font-mono text-[12px] text-ink md:inline"
          data-testid={`${rowTestId}-tag`}
        >
          {c.key}
        </span>
      )}
      <span className="font-serif text-[16px] text-ink md:hidden">
        {displayTitle}
      </span>
      <span
        className="truncate font-serif text-[14px] italic text-ink"
        data-testid={`${rowTestId}-authors`}
      >
        {displayAuthors}
      </span>
      <span
        className="hidden truncate font-serif text-[14px] text-ink-2 md:inline"
        data-testid={`${rowTestId}-title`}
      >
        {displayTitle}
      </span>
      <span
        className="hidden font-sans text-[12px] text-ink-3 md:inline"
        data-testid={`${rowTestId}-year`}
      >
        {c.year > 0 ? c.year : '—'}
      </span>
    </>
  );
};
