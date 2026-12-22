import { act, renderHook } from '@testing-library/react';
import { usePageFit } from './usePageFit';

let notify: () => void = () => undefined;

class FakeResizeObserver {
  constructor(callback: () => void) { notify = callback; }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}

const mountPage = (columnWidth: number, pageWidth: number): HTMLElement => {
  const column = document.createElement('div');
  column.dataset.testid = 'pdf-scroll';
  Object.defineProperty(column, 'clientWidth', { value: columnWidth });
  const page = document.createElement('div');
  page.style.width = `${pageWidth}px`;
  column.append(page);
  return page;
};

describe('usePageFit', () => {
  beforeEach(() => { vi.stubGlobal('ResizeObserver', FakeResizeObserver); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('shrinks a page wider than its column, and settles there', () => {
    const { result } = renderHook(() => usePageFit(1, true));
    const page = mountPage(390, 612);
    act(() => { result.current.onPageElement(1, page); notify(); });
    expect(result.current.fit).toBeCloseTo(358 / 612);
    page.style.width = `${612 * result.current.fit}px`;
    act(() => { notify(); });
    expect(result.current.fit).toBeCloseTo(358 / 612);
  });

  it('measures the natural width whatever the zoom', () => {
    const { result } = renderHook(() => usePageFit(2, true));
    act(() => { result.current.onPageElement(1, mountPage(390, 1224)); notify(); });
    expect(result.current.fit).toBeCloseTo(358 / 612);
  });

  it('leaves a page that already fits', () => {
    const { result } = renderHook(() => usePageFit(1, true));
    act(() => { result.current.onPageElement(1, mountPage(1000, 612)); notify(); });
    expect(result.current.fit).toBe(1);
  });

  it('does nothing on a wide screen', () => {
    const { result } = renderHook(() => usePageFit(1, false));
    act(() => { result.current.onPageElement(1, mountPage(390, 612)); });
    expect(result.current.fit).toBe(1);
  });
});
