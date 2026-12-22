import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { PdfViewer } from '@/components/pdf/PdfViewer/PdfViewer';
import { AnnotationLayer, useTextSelection, type AnnotatorAnnotation } from '@dopamindlabs/writer-pdf/annotations';
import { PdfSelectionStrip } from '@/components/pdf/highlights/PdfSelectionStrip';
import { PdfMarkContextMenu } from '@/components/pdf/highlights/PdfMarkContextMenu';
import { usePdfAnnotator } from '@/hooks/usePdfAnnotator';
import { getPdfMarkLabel } from '@/lib/pdf/pdfMarkLabel';

interface MediaViewerPdfProps {
  mediaId: string;
  spaceId: string;
  blob: Blob;
  title: string;
  /** Controlled viewport, lifted to the reader so the pager and crumb can share it. */
  page?: number;
  scale?: number;
  onPageChange?: (page: number) => void;
  onNumPagesChange?: (numPages: number) => void;
  onPageElement?: (page: number, el: HTMLElement | null) => void;
}

/**
 * The annotated PDF surface: the decomposed viewer with the highlight layer and
 * the selection strip mounted through its per-page overlay slot. Text selection
 * inside the viewer stashes a capture; the strip renders over the captured page
 * until an action or a dismissal clears it. Kept apart from `MediaViewerContent`
 * (which owns the back link and the empty states) so each changes for one reason.
 */
export const MediaViewerPdf = ({
  mediaId,
  spaceId,
  blob,
  title,
  page,
  scale,
  onPageChange,
  onNumPagesChange,
  onPageElement: reportPageElement,
}: MediaViewerPdfProps) => {
  const { t } = useTranslation('screens');
  const containerRef = useRef<HTMLDivElement>(null);
  const pageEls = useRef(new Map<number, HTMLElement>());
  const annotator = usePdfAnnotator({ mediaId, spaceId });

  useTextSelection({ containerRef, onCapture: annotator.handleCapture });

  const onPageElement = useCallback((page: number, el: HTMLElement | null): void => {
    if (el) pageEls.current.set(page, el);
    else pageEls.current.delete(page);
    reportPageElement?.(page, el);
  }, [reportPageElement]);

  const getMarkLabel = useCallback(
    (annotation: AnnotatorAnnotation): string =>
      getPdfMarkLabel(t, annotation),
    [t],
  );

  const { capture } = annotator;

  // The mark context menu wraps the whole viewer, not just the overlay, so a
  // right-click on the text layer (the marks themselves are pointer-transparent,
  // to never block selection) still reaches it and resolves to a mark by geometry.
  return (
    <PdfMarkContextMenu annotations={annotator.annotations} annotator={annotator}>
      <div ref={containerRef} className="h-full">
        <PdfViewer
          blob={blob}
          title={title}
          page={page}
          scale={scale}
          onPageChange={onPageChange}
          onNumPagesChange={onNumPagesChange}
          onPageElement={onPageElement}
          pageOverlay={(pageNumber) => {
            const stripPageEl = capture ? pageEls.current.get(capture.page) : undefined;
            return (
              <>
                <AnnotationLayer
                  annotations={annotator.annotations}
                  page={pageNumber}
                  getMarkLabel={getMarkLabel}
                />
                {capture?.page === pageNumber && stripPageEl ? (
                  <PdfSelectionStrip capture={capture} pageEl={stripPageEl} annotator={annotator} />
                ) : null}
              </>
            );
          }}
        />
      </div>
    </PdfMarkContextMenu>
  );
};
