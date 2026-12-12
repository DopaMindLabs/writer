import { type ReactNode } from 'react';
import { PdfPageView } from './PdfPageView';

interface PdfPageColumnProps {
  numPages: number;
  scale: number;
  pageOverlay?: (page: number) => ReactNode;
  onPageElement?: (page: number, el: HTMLElement | null) => void;
}

/**
 * Every page keeps a scroll target. PdfPageView mounts the canvas, text layer
 * and annotations only when that target approaches the reader viewport.
 */
export const PdfPageColumn = ({
  numPages,
  scale,
  pageOverlay,
  onPageElement,
}: PdfPageColumnProps) => (
  <div data-testid="pdf-page-column" className="flex flex-col items-center gap-4">
    {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
      <PdfPageView
        key={page}
        page={page}
        numPages={numPages}
        scale={scale}
        pageOverlay={pageOverlay}
        onPageElement={onPageElement}
      />
    ))}
  </div>
);
