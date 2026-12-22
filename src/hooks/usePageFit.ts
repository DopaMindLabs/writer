import { useCallback, useEffect, useRef, useState } from 'react';

const GUTTER_PX = 32;
/** Below this a change is rounding, and following it would never settle. */
const TOLERANCE = 0.005;

interface PageFit {
  /** Multiply the reader's zoom by this, so 100% means "fits the screen". */
  fit: number;
  onPageElement: (page: number, el: HTMLElement | null) => void;
}

/**
 * Shrinks a page that is wider than its column to the column's width. The page
 * box already carries its zoomed width, so its natural width is that divided by
 * the zoom applied when it was drawn. Pages narrower than the column are left alone.
 */
export const usePageFit = (scale: number, enabled: boolean): PageFit => {
  const [fit, setFit] = useState(1);
  const applied = useRef(scale);
  applied.current = scale * fit;
  const observer = useRef<ResizeObserver | null>(null);

  const measure = useCallback((el: HTMLElement) => {
    const column = el.closest('[data-testid="pdf-scroll"]')?.clientWidth ?? 0;
    const natural = Number.parseFloat(el.style.width) / applied.current;
    if (!column || !natural) return;
    const next = Math.min(1, (column - GUTTER_PX) / natural);
    setFit((current) => (Math.abs(current - next) < TOLERANCE ? current : next));
  }, []);

  const onPageElement = useCallback((page: number, el: HTMLElement | null) => {
    if (page !== 1) return;
    observer.current?.disconnect();
    if (!el || !enabled || typeof ResizeObserver === 'undefined') return;
    const next = new ResizeObserver(() => { measure(el); });
    next.observe(el);
    const column = el.closest('[data-testid="pdf-scroll"]');
    if (column) next.observe(column);
    observer.current = next;
  }, [enabled, measure]);

  useEffect(() => () => { observer.current?.disconnect(); }, []);

  return { fit: enabled ? fit : 1, onPageElement };
};
