import { useTranslation } from 'react-i18next';
import { ZoomControls } from '@dopamindlabs/writer-ui/ZoomControls';

interface PdfZoomControlProps {
  /** Current page scale (1 = 100%). */
  scale: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
}

/**
 * The page container moves zoom above the pager in narrow readers, including
 * split panes. Keep the buttons above the PDF text layer so they receive clicks.
 */
export const PdfZoomControl = (props: PdfZoomControlProps) => {
  const { t } = useTranslation('screens');
  return (
    <ZoomControls
      {...props}
      testId="pdf-zoom"
      className="absolute bottom-5 right-5 z-10 @max-lg/pdf-page:bottom-16"
      zoomOutLabel={t('pdfReader.zoom.zoomOut')}
      zoomInLabel={t('pdfReader.zoom.zoomIn')}
      resetLabel={t('pdfReader.zoom.reset', { pct: Math.round(props.scale * 100) })}
    />
  );
};
