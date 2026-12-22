import type { ReactNode } from 'react';
import { useUI, DEFAULT_PDF_READER_PREF, type PdfReaderPanel } from '@/store/ui';
import { usePdfAnnotations } from '@/hooks/usePdfAnnotations';
import { useTranslation } from 'react-i18next';
import { usePdfFiling } from '@/hooks/usePdfFiling';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { MIN_SCALE, MAX_SCALE, type PdfViewport } from '@dopamindlabs/writer-pdf/viewport';
import { PdfReaderRail } from '@/components/pdf/reader/PdfReaderRail';
import { PdfReaderPanelHost } from '@/components/pdf/reader/PdfReaderPanelHost';
import { PdfReaderOverflowMenu } from '@/components/pdf/reader/PdfReaderOverflowMenu';
import { PdfThumbRail } from '@/components/pdf/reader/PdfThumbRail';
import { PhonePdfBar } from '@/components/pdf/reader/PhonePdfBar';
import { useIsPhone } from '@/hooks/useIsPhone';
import { PdfReaderPageArea } from './PdfReaderPageArea';
import type { MediaItem, PdfAnnotation } from '@/db/schema';

interface PdfReaderSurfaceProps {
  spaceId: string;
  item: MediaItem;
  view: PdfViewport;
  /** Focus mode hides the thumbnail column, side panel and glyph rail. */
  focused?: boolean;
}

interface ReaderSideChromeProps {
  item: MediaItem;
  view: PdfViewport;
  annotations: PdfAnnotation[];
  overflowSlot: ReactNode;
}

/** The wide layout's active side panel and the glyph rail that switches it. */
const ReaderSideChrome = ({ item, view, annotations, overflowSlot }: ReaderSideChromeProps) => {
  const panel = useUI((s) => (s.pdfReaderPrefs[item.id] ?? DEFAULT_PDF_READER_PREF).panel);
  const setPref = useUI((s) => s.setPdfReaderPref);
  return (
    <>
      <PdfReaderPanelHost
        panel={panel}
        item={item}
        annotationCount={annotations.length}
        onNavigateToPage={view.goToPage}
      />
      <PdfReaderRail
        panel={panel}
        annotations={annotations}
        numPages={view.numPages}
        onPanelChange={(next: PdfReaderPanel) => { setPref(item.id, { panel: next }); }}
        onNavigateToPage={view.goToPage}
        overflowSlot={overflowSlot}
      />
    </>
  );
};

/**
 * The reader body: the page area with its quiet pager on the left, then — unless
 * the rail is hidden — the active side panel and the glyph rail. Reads the
 * per-document chrome memory from the store and drives the lifted viewport. In
 * focus mode every piece of side chrome folds away so the page owns the room.
 */
export const PdfReaderSurface = ({ spaceId, item, view, focused = false }: PdfReaderSurfaceProps) => {
  const { t } = useTranslation('screens');
  const filing = usePdfFiling(spaceId);
  const pref = useUI((s) => s.pdfReaderPrefs[item.id] ?? DEFAULT_PDF_READER_PREF);
  const annotations = usePdfAnnotations(item.id);
  const isPhone = useIsPhone();
  const showThumbs = pref.thumbs && !focused && !isPhone;
  const showRail = !pref.railHidden && !focused && !isPhone;

  const overflowMenu = (
    <PdfReaderOverflowMenu
      spaceId={spaceId}
      onFilePdf={() => filing.file(item.id)}
      canZoomIn={view.scale < MAX_SCALE}
      canZoomOut={view.scale > MIN_SCALE}
      onZoomIn={view.zoomIn}
      onZoomOut={view.zoomOut}
      onResetZoom={view.resetZoom}
    />
  );

  return (
    <div className="relative flex min-h-0 flex-1 bg-paper max-md:flex-col">
      {filing.failed && (
        <InlineBanner className="absolute inset-x-0 top-0 z-20" role="alert" kind="error" dismissible onDismiss={filing.dismiss}>
          {t('brainSpace.canvas.pdfFailed')}
        </InlineBanner>
      )}
      {showThumbs && (
        <PdfThumbRail
          blob={item.blob}
          numPages={view.numPages}
          activePage={view.pageNumber}
          annotations={annotations}
          onPageChange={view.goToPage}
          onPrev={view.prev}
          onNext={view.next}
        />
      )}
      <PdfReaderPageArea spaceId={spaceId} item={item} view={view} showPager={!showThumbs && !isPhone} />
      {isPhone && !focused && (
        <PhonePdfBar item={item} view={view} annotations={annotations} overflowSlot={overflowMenu} />
      )}
      {showRail && (
        <ReaderSideChrome item={item} view={view} annotations={annotations} overflowSlot={overflowMenu} />
      )}
    </div>
  );
};
