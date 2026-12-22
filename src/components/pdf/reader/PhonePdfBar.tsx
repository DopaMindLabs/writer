import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PdfViewport } from '@dopamindlabs/writer-pdf/viewport';
import { Highlighter, Info, LayoutGrid } from '@/components/libs/icons';
import { PdfHighlightsPanelContent } from '@/components/pdf/highlights/PdfHighlightsPanelContent';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { IconButton } from '@/components/ui/icon';
import type { MediaItem, PdfAnnotation } from '@/db/schema';
import { PdfInfoPanelContent } from './PdfInfoPanelContent';
import { PhonePdfPages } from './PhonePdfPages';

type Panel = 'pages' | 'highlights' | 'info';

interface PhonePdfBarProps {
  item: MediaItem;
  view: PdfViewport;
  annotations: PdfAnnotation[];
  /** The zoom and filing menu, which the wide layout keeps on its rail. */
  overflowSlot: ReactNode;
}

/** The reader's tools by the thumb. Each opens as a sheet over the page. */
export const PhonePdfBar = ({ item, view, annotations, overflowSlot }: PhonePdfBarProps) => {
  const { t } = useTranslation('screens');
  const [panel, setPanel] = useState<Panel | null>(null);
  const goTo = (page: number) => {
    setPanel(null);
    view.goToPage(page);
  };
  return (
    <div
      role="toolbar"
      aria-label={t('pdfReader.phone.bar')}
      data-testid="phone-pdf-bar"
      className="flex h-[calc(3.25rem+env(safe-area-inset-bottom))] shrink-0 items-center gap-1 border-t border-rule bg-paper px-2 pb-[env(safe-area-inset-bottom)]"
    >
      <IconButton icon={LayoutGrid} label={t('pdfReader.phone.pages')} onClick={() => { setPanel('pages'); }} data-testid="phone-pdf-pages" />
      <IconButton icon={Highlighter} label={t('pdfReader.phone.highlights')} onClick={() => { setPanel('highlights'); }} data-testid="phone-pdf-highlights" />
      <button
        type="button"
        aria-live="polite"
        data-testid="phone-pdf-position"
        onClick={() => { setPanel('pages'); }}
        className="h-11 min-w-0 flex-1 text-[15px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink"
      >
        {view.numPages > 0 && t('pdfReader.phone.position', { page: view.pageNumber, total: view.numPages })}
      </button>
      <IconButton icon={Info} label={t('pdfReader.phone.info')} onClick={() => { setPanel('info'); }} data-testid="phone-pdf-info" />
      {overflowSlot}
      <BottomSheet
        open={panel !== null}
        onOpenChange={(open) => { if (!open) setPanel(null); }}
        title={panel ? t(`pdfReader.phone.${panel}`) : ''}
        data-testid="phone-pdf-sheet"
      >
        {panel === 'pages' && (
          <PhonePdfPages blob={item.blob} numPages={view.numPages} activePage={view.pageNumber} annotations={annotations} onPick={goTo} />
        )}
        {panel === 'highlights' && <PdfHighlightsPanelContent mediaId={item.id} onNavigateToPage={goTo} />}
        {panel === 'info' && (
          <PdfInfoPanelContent name={item.name} pageCount={item.pageCount} size={item.size} createdAt={item.createdAt} annotationCount={annotations.length} />
        )}
      </BottomSheet>
    </div>
  );
};
