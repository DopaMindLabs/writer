import { MIN_SCALE, MAX_SCALE, type PdfViewport } from '@dopamindlabs/writer-pdf/viewport';
import { PdfPager } from '@/features/pdf-reader/components/reader/PdfPager';
import { PdfZoomControl } from '@/features/pdf-reader/components/reader/PdfZoomControl';
import { MediaViewerPdf } from './MediaViewerPdf';
import type { MediaItem } from '@/core/database/schema';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface PdfReaderPageAreaProps {
  spaceId: string;
  item: MediaItem;
  view: PdfViewport;
  /** The floating centre pager hides while the thumbnail column owns navigation. */
  showPager?: boolean;
}

/**
 * The page column: the rendered PDF and its in-view floating chrome — the quiet
 * pager and the zoom cluster, each shown only once the page count is known. Kept
 * apart from `PdfReaderSurface` so the surface owns the page/panel/rail layout
 * and this owns the viewport and its overlays.
 */
export const PdfReaderPageArea = ({
  spaceId,
  item,
  view,
  showPager = true,
}: PdfReaderPageAreaProps) => (
  <div className={cn('relative min-w-0 flex-1', showPager && '@container/pdf-page')}>
    <MediaViewerPdf
      mediaId={item.id}
      spaceId={spaceId}
      blob={item.blob}
      title={item.name}
      page={view.pageNumber}
      scale={view.scale}
      onPageChange={view.goToPage}
      onNumPagesChange={view.setNumPages}
    />
    {showPager && view.numPages > 0 && (
      <PdfPager
        pageNumber={view.pageNumber}
        numPages={view.numPages}
        onPrev={view.prev}
        onNext={view.next}
      />
    )}
    {view.numPages > 0 && (
      <PdfZoomControl
        scale={view.scale}
        canZoomIn={view.scale < MAX_SCALE}
        canZoomOut={view.scale > MIN_SCALE}
        onZoomIn={view.zoomIn}
        onZoomOut={view.zoomOut}
        onResetZoom={view.resetZoom}
      />
    )}
  </div>
);
