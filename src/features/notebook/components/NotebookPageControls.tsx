import { useTranslation } from 'react-i18next';
import { StepNavigation } from '@dopamindlabs/writer-ui/StepNavigation';

interface NotebookPageControlsProps {
  readonly pageNumber: number;
  readonly totalPages: number;
  readonly onPrevious: () => void;
  readonly onNext: () => void;
}

export const NotebookPageControls = ({
  pageNumber,
  totalPages,
  onPrevious,
  onNext,
}: NotebookPageControlsProps) => {
  const { t } = useTranslation('screens');
  return (
    <StepNavigation
      variant="arrows"
      current={pageNumber}
      total={totalPages}
      previousLabel={t('notebook.previousPage')}
      nextLabel={t('notebook.nextPage')}
      positionLabel={t('notebook.pagePosition', { current: pageNumber, total: totalPages })}
      onPrevious={onPrevious}
      onNext={onNext}
    />
  );
};
