import { motionReduced } from '@/app/theme/a11y-prefs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { createRef } from 'react';
import { usePdfScrollSync } from '@dopamindlabs/writer-pdf/scroll';

const PAGE_HEIGHT = 100;
const VIEWPORT = 80;

/**
 * jsdom does no layout, so stamp the geometry the sync reads: each page sits at
 * `(n-1) * PAGE_HEIGHT`, the viewport is `VIEWPORT` tall, and `scrollTop` is
 * settable to simulate a scroll.
 */
const buildScrollContainer = (numPages: number): HTMLDivElement => {
  const root = document.createElement('div');
  Object.defineProperty(root, 'clientHeight', { value: VIEWPORT, configurable: true });
  let scrollTop = 0;
  Object.defineProperty(root, 'scrollTop', {
    get: () => scrollTop,
    set: (v: number) => { scrollTop = v; },
    configurable: true,
  });
  for (let n = 1; n <= numPages; n += 1) {
    const page = document.createElement('div');
    page.dataset.pageNumber = String(n);
    page.dataset.testid = 'pdf-page';
    Object.defineProperty(page, 'offsetTop', { value: (n - 1) * PAGE_HEIGHT, configurable: true });
    root.appendChild(page);
  }
  document.body.appendChild(root);
  return root;
};

const pageEl = (root: HTMLElement, n: number): HTMLElement =>
  root.querySelector<HTMLElement>(`[data-page-number="${String(n)}"]`)!;

const scrollTo = async (root: HTMLElement, top: number): Promise<void> => {
  await act(async () => {
    root.scrollTop = top;
    root.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => { requestAnimationFrame(resolve); });
  });
};

describe('usePdfScrollSync', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('keeps a short page aligned to the top after a jump', async () => {
    const root = buildScrollContainer(8);
    Object.defineProperty(root, 'clientHeight', { value: 250 });
    const onPageChange = vi.fn();
    const scrollRef = { current: root };
    renderHook(() => usePdfScrollSync({ scrollRef, numPages: 8, page: 1, onPageChange, enabled: true }));
    await scrollTo(root, 100);
    expect(onPageChange).toHaveBeenLastCalledWith(2);
  });

  it('reports the page under the viewport midpoint as the active page', async () => {
    const root = buildScrollContainer(3);
    const scrollRef = createRef<HTMLElement>();
    scrollRef.current = root;
    const onPageChange = vi.fn();

    renderHook(() =>
      usePdfScrollSync({ scrollRef, numPages: 3, page: 1, onPageChange, enabled: true }),
    );

    // Scroll so page 2's top (100) sits above the midpoint (150 + 40 = 190).
    await scrollTo(root, 150);
    expect(onPageChange).toHaveBeenLastCalledWith(2);
  });

  it('keeps an explicit final page when the scroll range stops short of its top', async () => {
    const root = buildScrollContainer(8);
    Object.defineProperty(root, 'clientHeight', { value: 250 });
    Object.defineProperty(root, 'scrollHeight', { value: 800 });
    const onPageChange = vi.fn();
    const scrollRef = { current: root };
    const { rerender } = renderHook(
      (page) => usePdfScrollSync({ scrollRef, numPages: 8, page, onPageChange, enabled: true }),
      { initialProps: 1 },
    );
    rerender(8);
    await scrollTo(root, 550);
    expect(onPageChange).not.toHaveBeenCalled();
    await scrollTo(root, 405);
    expect(onPageChange).toHaveBeenLastCalledWith(6);
  });

  it('keeps the final page when scrollend precedes the last animation frame', async () => {
    const root = buildScrollContainer(8);
    Object.defineProperty(root, 'clientHeight', { value: 250 });
    Object.defineProperty(root, 'scrollHeight', { value: 800 });
    const onPageChange = vi.fn();
    const scrollRef = { current: root };
    const { rerender } = renderHook(
      (page) => usePdfScrollSync({ scrollRef, numPages: 8, page, onPageChange, enabled: true }),
      { initialProps: 1 },
    );
    rerender(8);
    await act(async () => {
      root.scrollTop = 550;
      root.dispatchEvent(new Event('scroll'));
      root.dispatchEvent(new Event('scrollend'));
      await new Promise((resolve) => { requestAnimationFrame(resolve); });
    });
    expect(onPageChange).not.toHaveBeenCalled();
    await scrollTo(root, 405);
    expect(onPageChange).toHaveBeenLastCalledWith(6);
  });

  it('does not report while it already sits on the active page', async () => {
    const root = buildScrollContainer(2);
    const scrollRef = createRef<HTMLElement>();
    scrollRef.current = root;
    const onPageChange = vi.fn();

    renderHook(() =>
      usePdfScrollSync({ scrollRef, numPages: 2, page: 1, onPageChange, enabled: true }),
    );

    await scrollTo(root, 0);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('ignores the nested React-PDF page number when measuring scroll positions', async () => {
    const root = buildScrollContainer(4);
    const innerPage = document.createElement('div');
    innerPage.dataset.pageNumber = '2';
    pageEl(root, 2).appendChild(innerPage);
    const onPageChange = vi.fn();
    const scrollRef = { current: root };
    renderHook(() => usePdfScrollSync({ scrollRef, numPages: 4, page: 1, onPageChange, enabled: true }));
    await scrollTo(root, 1);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('does not replace a smooth jump with intermediate pages, then follows manual scrolling', async () => {
    const root = buildScrollContainer(8);
    Object.defineProperty(root, 'scrollHeight', { value: 800 });
    const scrollRef = { current: root };
    const onPageChange = vi.fn();
    const { rerender } = renderHook(
      (page) => usePdfScrollSync({ scrollRef, numPages: 8, page, onPageChange, enabled: true }),
      { initialProps: 1 },
    );
    rerender(6);
    await scrollTo(root, 170);
    await scrollTo(root, 500);
    expect(onPageChange).not.toHaveBeenCalled();
    await scrollTo(root, 345);
    expect(onPageChange).toHaveBeenLastCalledWith(4);
  });

  it('scrolls a page into view when the active page jumps externally', () => {
    const root = buildScrollContainer(3);
    const scrollRef = createRef<HTMLElement>();
    scrollRef.current = root;
    const spy = vi.spyOn(pageEl(root, 3), 'scrollIntoView');

    const { rerender } = renderHook(
      ({ page }) =>
        usePdfScrollSync({ scrollRef, numPages: 3, page, onPageChange: vi.fn(), enabled: true }),
      { initialProps: { page: 1 } },
    );

    rerender({ page: 3 });
    expect(spy).toHaveBeenCalled();
  });

  it('exposes scrollToPage for imperative jumps', () => {
    const root = buildScrollContainer(2);
    const scrollRef = createRef<HTMLElement>();
    scrollRef.current = root;
    const spy = vi.spyOn(pageEl(root, 2), 'scrollIntoView');

    const { result } = renderHook(() =>
      usePdfScrollSync({ scrollRef, numPages: 2, page: 1, onPageChange: vi.fn(), enabled: true, motionReduced }),
    );

    const { documentElement } = document;
    const previous = documentElement.getAttribute('data-motion');
    try {
      documentElement.setAttribute('data-motion', 'reduced');
      result.current.scrollToPage(2);
      expect(spy).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' });
      documentElement.setAttribute('data-motion', 'full');
      result.current.scrollToPage(2);
      expect(spy).toHaveBeenLastCalledWith({ block: 'start', behavior: 'smooth' });
    } finally {
      if (previous === null) documentElement.removeAttribute('data-motion');
      else documentElement.setAttribute('data-motion', previous);
    }
  });

  it('does no wiring while disabled', async () => {
    const root = buildScrollContainer(2);
    const scrollRef = createRef<HTMLElement>();
    scrollRef.current = root;
    const onPageChange = vi.fn();

    renderHook(() =>
      usePdfScrollSync({ scrollRef, numPages: 2, page: 1, onPageChange, enabled: false }),
    );

    await scrollTo(root, 200);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('resumes page tracking if a user interrupts a smooth scroll', async () => {
    const root = buildScrollContainer(8);
    Object.defineProperty(root, 'scrollHeight', { value: 800 });
    const scrollRef = { current: root };
    const onPageChange = vi.fn();
    const { rerender } = renderHook(
      (page) => usePdfScrollSync({ scrollRef, numPages: 8, page, onPageChange, enabled: true }),
      { initialProps: 1 },
    );
    rerender(8);
    await scrollTo(root, 270);
    expect(onPageChange).not.toHaveBeenCalled();
    act(() => { root.dispatchEvent(new Event('scrollend')); });
    expect(onPageChange).toHaveBeenLastCalledWith(4);
  });
});
