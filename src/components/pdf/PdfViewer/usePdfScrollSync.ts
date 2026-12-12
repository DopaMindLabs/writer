import { motionReduced } from '@/theme/a11y-prefs';
import { useCallback, useEffect, useRef, type RefObject } from 'react';

interface PdfScrollSyncInput {
  /** The scroll container whose `[data-page-number]` children are the pages. */
  scrollRef: RefObject<HTMLElement | null>;
  /** The parsed page count; the listener re-attaches when it changes. */
  numPages: number;
  /** The active page, driven by scroll and by external jumps. */
  page: number;
  /** Reports the page under the viewport as the scroll settles. */
  onPageChange?: (page: number) => void;
  /** Skip all wiring while the document is not yet ready (no pages mounted). */
  enabled: boolean;
}

interface PdfScrollSync {
  /** Scroll a page to the top of the viewport (used by thumbnails/pager/keys). */
  scrollToPage: (page: number) => void;
}

const pageElement = (
  root: HTMLElement | null,
  page: number,
): HTMLElement | null =>
  root?.querySelector<HTMLElement>(`[data-page-number="${String(page)}"]`) ?? null;

/** Only the outer wrappers have offsets relative to the reader scroll box. */
const activePageFrom = (root: HTMLElement): number => {
  const midpoint = root.scrollTop + root.clientHeight / 2;
  let active = 1;
  for (const el of root.querySelectorAll<HTMLElement>('[data-testid="pdf-page"]')) {
    // A thumbnail jump aligns its target to the top even when several pages fit.
    if (Math.abs(el.offsetTop - root.scrollTop) <= 1) return Number(el.dataset.pageNumber);
    if (el.offsetTop <= midpoint) active = Number(el.dataset.pageNumber);
    else break;
  }
  return active;
};

/** The last few pages can share a destination when several fit at once. */
const atDestination = (root: HTMLElement, target: HTMLElement): boolean => {
  const top = Math.min(target.offsetTop, root.scrollHeight - root.clientHeight);
  return Math.abs(root.scrollTop - top) <= 1;
};

const observeScroll = (
  root: HTMLElement,
  jump: RefObject<HTMLElement | null>,
  report: (page: number) => void,
) => {
  let frame = 0;
  const update = (settled: boolean) => {
    if (jump.current) {
      const reached = atDestination(root, jump.current);
      if (!reached && !settled) return;
      jump.current = null;
      if (reached) return;
    }
    report(activePageFrom(root));
  };
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { update(false); });
  };
  const onScrollEnd = () => {
    if (!jump.current) return;
    cancelAnimationFrame(frame);
    update(true);
  };
  root.addEventListener('scroll', onScroll, { passive: true });
  root.addEventListener('scrollend', onScrollEnd);
  return () => {
    root.removeEventListener('scroll', onScroll);
    root.removeEventListener('scrollend', onScrollEnd);
    cancelAnimationFrame(frame);
  };
};

/** Preserve explicit navigation through a smooth scroll, including a clamped end position. */
export const usePdfScrollSync = ({
  scrollRef,
  numPages,
  page,
  onPageChange,
  enabled,
}: PdfScrollSyncInput): PdfScrollSync => {
  const lastReportedRef = useRef(page);
  const jump = useRef<HTMLElement | null>(null);

  const scrollToPage = useCallback(
    (target: number) => {
      const root = scrollRef.current;
      const element = pageElement(root, target);
      if (!root || !element) return;
      jump.current = atDestination(root, element) ? null : element;
      element.scrollIntoView({
        block: 'start',
        behavior: motionReduced() ? 'auto' : 'smooth',
      });
    },
    [scrollRef],
  );

  useEffect(() => {
    const root = scrollRef.current;
    if (!enabled || !root || numPages === 0) return;
    return observeScroll(root, jump, (active) => {
      if (active !== lastReportedRef.current) {
        lastReportedRef.current = active;
        onPageChange?.(active);
      }
    });
  }, [enabled, numPages, scrollRef, onPageChange]);

  useEffect(() => {
    if (page === lastReportedRef.current) return;
    lastReportedRef.current = page;
    scrollToPage(page);
  }, [page, scrollToPage]);

  return { scrollToPage };
};
