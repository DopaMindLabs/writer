import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { InfoIcon, PilcrowIcon, ReaderRail } from '@dopamindlabs/writer-ui';
import type { PdfReaderPanel } from '@/core/state/ui';
import type { PdfAnnotation } from '@/core/database/schema';
import { PdfRailTicks } from './PdfRailTicks';

interface PdfReaderRailProps {
  panel: PdfReaderPanel;
  annotations: PdfAnnotation[];
  numPages: number;
  onPanelChange: (panel: PdfReaderPanel) => void;
  onNavigateToPage: (page: number) => void;
  overflowSlot: ReactNode;
}

export const PdfReaderRail = ({
  panel,
  annotations,
  numPages,
  onPanelChange,
  onNavigateToPage,
  overflowSlot,
}: PdfReaderRailProps) => {
  const { t } = useTranslation('screens');

  return (
    <ReaderRail
      testId="pdf-reader-rail"
      active={panel}
      onChange={onPanelChange}
      items={[
        {
          id: 'highlights',
          icon: PilcrowIcon,
          label: t('pdfHighlights.title'),
          count: annotations.length,
          testId: 'pdf-rail-highlights',
        },
        { id: 'info', icon: InfoIcon, label: t('pdfReader.info'), testId: 'pdf-rail-info' },
      ]}
      overlay={
        <PdfRailTicks
          annotations={annotations}
          numPages={numPages}
          onNavigateToPage={onNavigateToPage}
        />
      }
      footer={overflowSlot}
    />
  );
};
