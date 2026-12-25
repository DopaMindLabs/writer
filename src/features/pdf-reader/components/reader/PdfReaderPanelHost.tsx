import { useTranslation } from 'react-i18next';
import { ReaderPanel } from '@dopamindlabs/writer-ui/ReaderPanel';
import { PdfInfoPanelContent } from './PdfInfoPanelContent';
import { PdfHighlightsPanelContent } from '@/features/pdf-reader/components/highlights/PdfHighlightsPanelContent';
import type { PdfReaderPanel as PdfReaderPanelKind } from '@/core/state/ui';
import type { MediaItem } from '@/core/database/schema';

interface PdfReaderPanelHostProps {
  panel: PdfReaderPanelKind;
  item: MediaItem;
  annotationCount: number;
  onNavigateToPage: (page: number) => void;
}

/**
 * Picks the panel body for the current `panel` value and wraps it in the shared
 * shell: the highlights list, the document-info rows, or nothing. Keeps the
 * reader surface free of the per-panel branching.
 */
export const PdfReaderPanelHost = ({
  panel,
  item,
  annotationCount,
  onNavigateToPage,
}: PdfReaderPanelHostProps) => {
  const { t } = useTranslation('screens');

  if (panel === 'highlights') {
    return (
      <ReaderPanel testId="pdf-reader-panel" title={t('pdfHighlights.title')} count={annotationCount}>
        <PdfHighlightsPanelContent mediaId={item.id} onNavigateToPage={onNavigateToPage} />
      </ReaderPanel>
    );
  }
  if (panel === 'info') {
    return (
      <ReaderPanel testId="pdf-reader-panel" title={t('pdfReader.info')}>
        <PdfInfoPanelContent
          name={item.name}
          pageCount={item.pageCount}
          size={item.size}
          createdAt={item.createdAt}
          annotationCount={annotationCount}
        />
      </ReaderPanel>
    );
  }
  return null;
};
