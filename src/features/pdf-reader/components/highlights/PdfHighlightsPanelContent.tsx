import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AnnotationList, borderRecipe, type AnnotatorAnnotation } from '@dopamindlabs/writer-pdf/annotations';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { usePdfAnnotations } from '@/features/pdf-reader/hooks/usePdfAnnotations';
import { formatAnnotationTimestamp } from '@/features/pdf-reader/utils/formatAnnotationTimestamp';
import type { HighlightColor } from '@/app/theme/tokens';

interface PdfHighlightsPanelContentProps {
  mediaId: string;
  onNavigateToPage?: (page: number) => void;
  footerSlot?: ReactNode;
}

type Target = Pick<AnnotatorAnnotation, 'page' | 'id'>;

/** A distant page keeps its wrapper, but its marks mount only as it approaches. */
const useMarkFocus = () => {
  const [target, setTarget] = useState<Target>();
  useEffect(() => {
    if (!target) return;
    const page = document.querySelector(`[data-testid="pdf-page"][data-page-number="${String(target.page)}"]`);
    const focusMark = () => {
      const marks = (page ?? document).querySelectorAll<HTMLElement>('[data-highlight-id]');
      const mark = Array.from(marks).find((el) => el.dataset.highlightId === target.id);
      mark?.focus();
      return Boolean(mark);
    };
    if (focusMark() || !page) return;
    const observer = new MutationObserver(() => {
      if (focusMark()) stop();
    });
    const stop = () => {
      observer.disconnect();
      document.removeEventListener('focusin', stop);
      document.removeEventListener('pointerdown', stop);
      document.removeEventListener('keydown', stop);
    };
    observer.observe(page, { childList: true, subtree: true });
    document.addEventListener('focusin', stop);
    document.addEventListener('pointerdown', stop);
    document.addEventListener('keydown', stop);
    return stop;
  }, [target]);
  return setTarget;
};

/**
 * The Highlights & notes panel body: the quiet grouped list plus an empty state,
 * bound to the live annotations. Activating a row moves the reader to that page
 * and focuses the mark.
 */
export const PdfHighlightsPanelContent = ({
  mediaId,
  onNavigateToPage,
  footerSlot,
}: PdfHighlightsPanelContentProps) => {
  const { t, i18n } = useTranslation('screens');
  const annotations = usePdfAnnotations(mediaId);
  const focusMark = useMarkFocus();

  const onActivate = ({ page, id }: AnnotatorAnnotation): void => {
    onNavigateToPage?.(page);
    focusMark({ page, id });
  };

  return (
    <div data-testid="pdf-highlights-panel">
      <AnnotationList
        annotations={annotations}
        colorBorderClassName={(id) => borderRecipe({ color: id as HighlightColor })}
        formatGroupLabel={(page) => t('pdfHighlights.pageLabel', { page })}
        formatTimestamp={(annotation) => {
          const time = formatAnnotationTimestamp(annotation.createdAt, new Date(), i18n.language);
          return annotation.note ? t('pdfHighlights.timestampWithNote', { time }) : time;
        }}
        onActivate={onActivate}
        emptySlot={<EmptyState caption={t('pdfHighlights.emptyCaption')} />}
      />
      {footerSlot}
    </div>
  );
};
