import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { ChevronLeft, ChevronRight } from '@dopamindlabs/writer-ui/icons';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onSetPage: Dispatch<SetStateAction<number>>;
}

export const Pagination = ({ currentPage, totalPages, onSetPage }: PaginationProps) => {
  const { t } = useTranslation('screens');
  return (
    <span className="flex items-center gap-2">
      <IconButton
        icon={ChevronLeft}
        label={t('citations.prevPage')}
        onClick={() => { onSetPage((p) => Math.max(0, p - 1)); }}
        disabled={currentPage === 0}
        iconSize="xs"
        className="h-5 w-5"
        data-testid="citations-prev-page"
      />
      <span data-testid="citations-page-indicator">
        {currentPage + 1}/{totalPages}
      </span>
      <IconButton
        icon={ChevronRight}
        label={t('citations.nextPage')}
        onClick={() => { onSetPage((p) => Math.min(totalPages - 1, p + 1)); }}
        disabled={currentPage >= totalPages - 1}
        iconSize="xs"
        className="h-5 w-5"
        data-testid="citations-next-page"
      />
    </span>
  );
};
