import { Button } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { Pagination } from '@dopamindlabs/writer-ui/Pagination';

interface CitationsFooterProps {
  xPad: string;
  shown: number;
  onThisPage: number;
  totalCitations: number;
  currentPage: number;
  totalPages: number;
  onExport: () => void;
  onSetPage: Dispatch<SetStateAction<number>>;
}

export const CitationsFooter = ({
  xPad,
  shown,
  onThisPage,
  totalCitations,
  currentPage,
  totalPages,
  onExport,
  onSetPage,
}: CitationsFooterProps) => {
  const { t } = useTranslation('screens');
  return (
    <div
      className={cn(
        eyebrowRecipe(),
        'flex flex-col gap-2 border-t border-rule py-3 md:flex-row md:items-center md:justify-between',
        xPad,
      )}
    >
      <span>{t('citations.style')}</span>

      <div className="flex items-center gap-3">
        <span data-testid="citations-counts">
          {t('citations.summary', { filtered: shown, shown: onThisPage })}
        </span>
        {totalPages > 1 && (
          <Pagination
            testId="citations"
            previousLabel={t('citations.prevPage')}
            nextLabel={t('citations.nextPage')}
            currentPage={currentPage}
            totalPages={totalPages}
            onSetPage={onSetPage}
          />
        )}
      </div>
      <Button
        kind="ghost"
        size="xs"
        onClick={onExport}
        disabled={totalCitations === 0}
        data-testid="citations-export"
      >
        {t('citations.exportBib')}
      </Button>
    </div>
  );
};
