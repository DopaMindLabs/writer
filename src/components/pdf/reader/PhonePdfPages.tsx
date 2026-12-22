import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { PdfAnnotation } from '@/db/schema';
import { usePdfThumbnails } from '@/hooks/usePdfThumbnails';
import { PdfThumb } from './PdfThumb';
import { colorsByPage } from './thumbColors';
import { useThumbVisibility } from './useThumbVisibility';

// A third of a phone's width, at twice the density.
const THUMB_RENDER_WIDTH = 220;

interface PhonePdfPagesProps {
  blob: Blob;
  numPages: number;
  activePage: number;
  annotations: PdfAnnotation[];
  onPick: (page: number) => void;
}

/** The phone's page picker: three thumbnails across, rendered as they scroll into view. */
export const PhonePdfPages = ({ blob, numPages, activePage, annotations, onPick }: PhonePdfPagesProps) => {
  const { t } = useTranslation('screens');
  const { thumbs, requestPage } = usePdfThumbnails(blob, { width: THUMB_RENDER_WIDTH });
  const { rootRef, register } = useThumbVisibility(requestPage);
  const colors = useMemo(() => colorsByPage(annotations), [annotations]);
  return (
    <nav aria-label={t('pdfReader.thumbs.region')}>
      <div ref={rootRef} className="grid h-[60vh] grid-cols-3 content-start gap-4 overflow-y-auto px-5 pb-6 pt-1">
        {Array.from({ length: numPages }, (_, i) => i + 1).map((page) => (
          <PdfThumb
            key={page}
            large
            page={page}
            active={page === activePage}
            src={thumbs[page]}
            colors={colors[page] ?? []}
            onSelect={onPick}
            innerRef={(el) => { register(page, el); }}
          />
        ))}
      </div>
    </nav>
  );
};
