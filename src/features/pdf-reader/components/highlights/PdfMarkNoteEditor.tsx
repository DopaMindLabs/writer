import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { InlineBanner } from '@dopamindlabs/writer-ui/InlineBanner';
import { SelectionStripNoteEditor, swatchRecipe } from '@dopamindlabs/writer-pdf/annotations';
import type { PdfAnnotation } from '@/core/database/schema';

const CHASSIS =
  'pointer-events-auto absolute z-50 w-max max-w-full overflow-auto border border-rule bg-paper shadow-overlay-popover';

const px = (value: number): string => `${String(value)}px`;

const clamp = (point: number, min: number, max: number) => Math.max(min, Math.min(point, max));

/** Place the editor in the intersection of its page and the visible reader pane. */
const useMarkPosition = (mark: PdfAnnotation) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const editor = ref.current;
    const page = editor?.parentElement;
    if (!editor || !page) return;
    const pane = page.closest<HTMLElement>('[data-testid="pdf-scroll"]') ?? page;
    const x = Math.min(...mark.rects.map((rect) => rect.x));
    const y = Math.min(...mark.rects.map((rect) => rect.y));
    const place = () => {
      const box = page.getBoundingClientRect();
      const view = pane.getBoundingClientRect();
      const left = Math.max(0, view.left - box.left);
      const top = Math.max(0, view.top - box.top);
      const right = Math.min(box.width, view.left + pane.clientWidth - box.left);
      const bottom = Math.min(box.height, view.top + pane.clientHeight - box.top);
      if (right <= left || bottom <= top) return;
      editor.style.maxWidth = px(right - left);
      editor.style.maxHeight = px(bottom - top);
      editor.style.left = px(clamp(x * box.width, left, right - editor.offsetWidth));
      editor.style.top = px(clamp(y * box.height, top, bottom - editor.offsetHeight));
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(page);
    observer.observe(pane);
    observer.observe(editor);
    pane.addEventListener('scroll', place, { passive: true });
    return () => {
      observer.disconnect();
      pane.removeEventListener('scroll', place);
    };
  }, [mark]);
  return ref;
};

interface PdfMarkNoteEditorProps {
  mark: PdfAnnotation;
  onSave: (note: string) => Promise<void>;
  onCancel: () => void;
}

export const PdfMarkNoteEditor = ({ mark, onSave, onCancel }: PdfMarkNoteEditorProps) => {
  const { t } = useTranslation('screens');
  const ref = useMarkPosition(mark);
  const [status, setStatus] = useState<'idle' | 'saving' | 'failed'>('idle');
  const saving = status === 'saving';
  const save = async (note: string) => {
    setStatus('saving');
    try {
      await onSave(note);
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div
      className={CHASSIS}
      ref={ref}
      aria-busy={saving}
      data-testid="pdf-mark-note-editor"
    >
      {status === 'failed' && (
        <InlineBanner className="max-w-64" kind="error" role="alert">
          {t('pdfStrip.noteSaveFailed')}
        </InlineBanner>
      )}
      <SelectionStripNoteEditor
        colorSwatchClassName={swatchRecipe({ color: mark.color })}
        eyebrow={t('pdfStrip.noteEyebrow', { page: mark.page })}
        placeholder={t('pdfStrip.notePlaceholder')}
        cancelHint={saving ? '' : t('pdfStrip.noteCancelHint')}
        saveHint={saving ? t('pdfStrip.noteSaving') : t('pdfStrip.noteSaveHint')}
        saving={saving}
        initialValue={mark.note ?? ''}
        onSave={(value) => { void save(value); }}
        onCancel={onCancel}
      />
    </div>
  );
};
