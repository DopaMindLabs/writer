import { useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { ContextMenu, ContextMenuTrigger, ContextMenuContent } from '@dopamindlabs/writer-ui/context-menu';
import { useDeferredMenuAction } from '@/app/navigation/useDeferredMenuAction';
import { PdfMarkMenuContent } from './PdfMarkMenuContent';
import { PdfMarkNoteEditor } from './PdfMarkNoteEditor';
import { swatchRecipe, type StripColor } from '@dopamindlabs/writer-pdf/annotations';
import { HL_COLORS, type HighlightColor } from '@/app/theme/tokens';
import { markIdAtPoint } from '@/features/pdf-reader/utils/markIdAtPoint';
import type { PdfAnnotation } from '@/core/database/schema';
import type { PdfAnnotator } from '@/features/pdf-reader/hooks/usePdfAnnotator';

const COLOR_IDS = Object.keys(HL_COLORS) as HighlightColor[];

/** Keyboard path: the menu key fires `contextmenu` on the focused mark button. */
const markFromEvent = (target: EventTarget | null): string | null => {
  const el = target instanceof HTMLElement ? target.closest('[data-highlight-id]') : null;
  return el?.getAttribute('data-highlight-id') ?? null;
};

/**
 * Mouse path: the marks are pointer-transparent (so selection is never blocked),
 * so a right-click lands on the text layer, not a mark. Resolve it to a mark by
 * projecting the click into the page's fraction space and hit-testing geometry.
 */
const markFromPoint = (
  event: React.MouseEvent,
  annotations: PdfAnnotation[],
): string | null => {
  const target = event.target instanceof HTMLElement ? event.target : null;
  const pageEl = target?.closest<HTMLElement>('[data-page-number]');
  if (!pageEl) return null;
  const box = pageEl.getBoundingClientRect();
  if (box.width === 0 || box.height === 0) return null;
  return markIdAtPoint(
    annotations,
    Number(pageEl.dataset.pageNumber),
    (event.clientX - box.left) / box.width,
    (event.clientY - box.top) / box.height,
  );
};

interface PdfMarkContextMenuProps {
  annotations: PdfAnnotation[];
  annotator: PdfAnnotator;
  children: ReactNode;
}

/**
 * The secondary, power-user path for managing existing marks: right-click (or
 * the menu key) on a mark opens a menu to recolour it, add/edit its note, or
 * remove it. Right-clicking empty ground is left to the browser — the capture
 * guard stops the menu only when the target is not a mark. The one note-editing
 * surface (reused from the strip) opens anchored over the mark.
 */
export const PdfMarkContextMenu = ({
  annotations,
  annotator,
  children,
}: PdfMarkContextMenuProps) => {
  const { t } = useTranslation('screens');
  const [page, setPage] = useState<HTMLElement | null>(null);
  const [active, setActive] = useState<PdfAnnotation | null>(null);
  const [editor, setEditor] = useState<{ mark: PdfAnnotation; page: HTMLElement } | null>(null);
  const deferred = useDeferredMenuAction();

  const guard = (event: React.MouseEvent): void => {
    const id = markFromEvent(event.target) ?? markFromPoint(event, annotations);
    if (!id) {
      event.stopPropagation();
      return;
    }
    setPage(event.target instanceof Element ? event.target.closest('[data-testid="pdf-page"]') : null);
    setActive(annotations.find((a) => a.id === id) ?? null);
  };

  const colors: StripColor[] = COLOR_IDS.map((id) => ({
    id,
    swatchClassName: swatchRecipe({ color: id }),
    label: t(`pdfHighlight.colors.${id}`),
  }));

  return (
    <>
      <div className="contents" onContextMenuCapture={guard}>
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <div className="contents">{children}</div>
          </ContextMenuTrigger>
          <ContextMenuContent data-testid="pdf-mark-menu" onCloseAutoFocus={deferred.onCloseAutoFocus}>
            {active ? (
              <PdfMarkMenuContent
                mark={active}
                colors={colors}
                annotator={annotator}
                onEditNote={() => {
                  if (page) deferred.defer(() => { setEditor({ mark: active, page }); });
                }}
              />
            ) : null}
          </ContextMenuContent>
        </ContextMenu>
      </div>
      {editor ? createPortal(
        <PdfMarkNoteEditor
          key={editor.mark.id}
          mark={editor.mark}
          onSave={async (note) => {
            await annotator.setNote(editor.mark.id, note);
            setEditor((current) => current === editor ? null : current);
          }}
          onCancel={() => { setEditor(null); }}
        />,
        editor.page,
      ) : null}
    </>
  );
};
