import { useTranslation } from 'react-i18next';
import { PageControls } from '@dopamindlabs/writer-ui/PageControls';

interface PdfPagerProps {
  placement?: 'floating' | 'footer';
  pageNumber: number;
  numPages: number;
  onPrev: () => void;
  onNext: () => void;
}

export const PdfPager = ({ pageNumber, numPages, onPrev, onNext, placement = 'floating' }: PdfPagerProps) => {
  const { t } = useTranslation('screens');
  return (
    <PageControls
      placement={placement}
      page={pageNumber}
      total={numPages}
      testId={placement === 'footer' ? 'pdf-thumb-pager' : 'pdf-pager'}
      previousLabel={t('mediaLibrary.viewer.prevPage')}
      nextLabel={t('mediaLibrary.viewer.nextPage')}
      positionLabel={t('mediaLibrary.viewer.pageReadout', { page: pageNumber, total: numPages })}
      onPrevious={onPrev}
      onNext={onNext}
    />
  );
};
