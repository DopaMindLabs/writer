import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, Files } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { cn } from '@/lib/utils';

interface NotebookPageControlsProps {
  readonly folderName?: string;
  readonly strip?: { visible: boolean; toggle: () => void };
  readonly pageNumber: number;
  readonly totalPages: number;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

export const NotebookPageControls = ({
  pageNumber, folderName, strip, totalPages, onPrevious, onNext,
}: NotebookPageControlsProps) => {
  const { t } = useTranslation('screens');
  const thumbnails = t('notebook.pageThumbnails');
  const position = t('notebook.pagePosition', { current: pageNumber, total: totalPages });
  const hasPages = totalPages > 0;
  return (
    <div className="flex min-w-0 max-w-full items-center gap-0.5">
      {strip && <IconButton icon={Files} label={thumbnails} title={thumbnails} active={strip.visible}
        className="mr-1 shrink-0 md:mr-2" strokeWidth={1.5} onClick={strip.toggle} />}
      {hasPages && <IconButton icon={ChevronLeft} iconSize="xs" label={t('notebook.previousPage')}
        disabled={pageNumber <= 1} onClick={onPrevious} className="shrink-0 disabled:opacity-50" />}
      <div className={cn('flex min-w-0 items-center gap-1 font-sans text-xs tracking-normal text-ink-3', strip?.visible && 'hidden md:flex')}>
        {folderName && <span className="max-w-24 truncate text-ink md:max-w-32" title={folderName}>{folderName}</span>}
        {folderName && hasPages && <span aria-hidden>·</span>}
        {hasPages && <span className="whitespace-nowrap">{position}</span>}
      </div>
      {hasPages && <IconButton icon={ChevronRight} iconSize="xs" label={t('notebook.nextPage')}
        disabled={pageNumber >= totalPages} onClick={onNext} className="shrink-0 disabled:opacity-50" />}
    </div>
  );
};
