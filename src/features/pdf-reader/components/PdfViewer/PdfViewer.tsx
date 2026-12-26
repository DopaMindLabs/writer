import { PdfViewer as PackageViewer, type PdfViewerProps as PackageProps } from '@dopamindlabs/writer-pdf';
import { useTranslation } from 'react-i18next';
import { motionReduced } from '@/app/theme/a11y-prefs';
import { PdfViewerStatus } from './PdfViewerStatus';

export type PdfViewerProps = Omit<PackageProps, 'Status' | 'pageLabel' | 'motionReduced' | 'singlePage'>;

export const PdfViewer = (props: PdfViewerProps) => {
  const { t } = useTranslation('screens');
  return (
    <PackageViewer
      {...props}
      Status={PdfViewerStatus}
      motionReduced={motionReduced}
      pageLabel={(page, total) => t('mediaLibrary.viewer.pageLabel', { page, total })}
    />
  );
};
