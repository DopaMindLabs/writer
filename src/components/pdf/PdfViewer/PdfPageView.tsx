import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Page } from '@/lib/pdf/pdfAdapter';

interface PdfPageViewProps {
  page: number;
  numPages: number;
  scale: number;
  pageOverlay?: (page: number) => ReactNode;
  onPageElement?: (page: number, el: HTMLElement | null) => void;
}

/**
 * One rendered page: the text layer stays on (real, selectable text — the basis
 * for highlighting) and react-pdf's annotation layer is off. Only nearby pages mount canvases.
 * Offscreen wrappers retain their measured dimensions at the current zoom. The wrapper ref is reported so a
 * highlight layer can project onto the exact page box; the overlay slot sits
 * over the canvas, pointer-transparent so text selection reaches the text layer.
 *
 * The slot itself carries no `z-index`: highlight tints must stay in the page's
 * own stacking context so their `mix-blend-multiply` blends against the canvas
 * glyphs (a `z-index` here would isolate them and paint the tints solid). The
 * marks stay pointer-transparent, so text selection reaches the text layer over
 * a highlight as freely as over bare text.
 */
export const PdfPageView = ({
  page,
  numPages,
  scale,
  pageOverlay,
  onPageElement,
}: PdfPageViewProps) => {
  const { t } = useTranslation('screens');

  const root = useRef<HTMLDivElement | null>(null);
  const [near, setNear] = useState(page <= 4);
  const [size, setSize] = useState({ width: 612, height: 792 });
  useEffect(() => {
    if (!root.current || numPages <= 4) return;
    const observer = new IntersectionObserver(([entry]) => {
      setNear(entry.isIntersecting);
    }, { rootMargin: '800px 0px' });
    observer.observe(root.current);
    return () => { observer.disconnect(); };
  }, [numPages]);

  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      root.current = el;
      onPageElement?.(page, el);
    },
    [onPageElement, page],
  );

  return (
    <div
      ref={setRef}
      data-testid="pdf-page"
      data-page-number={page}
      role="group"
      aria-label={t('mediaLibrary.viewer.pageLabel', { page, total: numPages })}
      className="relative mx-auto w-fit"
    >
      {near || numPages <= 4 ? (
        <Page
          pageNumber={page}
          scale={scale}
          onLoadSuccess={(pdfPage) => {
            const { width, height } = pdfPage.getViewport({ scale: 1 });
            setSize({ width, height });
          }}
          renderTextLayer
          renderAnnotationLayer={false}
        />
      ) : (
        <div aria-hidden style={{ width: size.width * scale, height: size.height * scale }} />
      )}
      {(near || numPages <= 4) && pageOverlay ? (
        <div className="pointer-events-none absolute inset-0" data-testid="pdf-page-overlay">
          {pageOverlay(page)}
        </div>
      ) : null}
    </div>
  );
};
