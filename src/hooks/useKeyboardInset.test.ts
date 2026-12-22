import { act, renderHook } from '@/test/test-utils';
import { useKeyboardInset } from './useKeyboardInset';

class FakeViewport extends EventTarget {
  height = 800;
  scale = 1;
  offsetTop = 0;
}

const inset = () => document.documentElement.style.getPropertyValue('--keyboard-inset');

describe('useKeyboardInset', () => {
  let viewport: FakeViewport;
  const scrollTo = vi.fn();

  beforeEach(() => {
    viewport = new FakeViewport();
    scrollTo.mockClear();
    vi.stubGlobal('innerHeight', 800);
    vi.stubGlobal('visualViewport', viewport);
    vi.stubGlobal('scrollTo', scrollTo);
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  const resizeTo = (next: Partial<Pick<FakeViewport, 'height' | 'scale' | 'offsetTop'>>) => {
    act(() => {
      Object.assign(viewport, next);
      viewport.dispatchEvent(new Event('resize'));
    });
  };

  it('publishes the height the keyboard covers and clears it when it closes', () => {
    renderHook(() => { useKeyboardInset(); });
    expect(inset()).toBe('0px');
    resizeTo({ height: 500, offsetTop: 40 });
    expect(inset()).toBe('300px');
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    resizeTo({ height: 800, offsetTop: 0 });
    expect(inset()).toBe('0px');
  });

  it.each([
    ['a browser bar', { height: 740 }],
    ['pinch zoom', { height: 400, scale: 2 }],
  ])('ignores %s', (_name, next) => {
    renderHook(() => { useKeyboardInset(); });
    resizeTo(next);
    expect(inset()).toBe('0px');
  });

  it('removes the property on unmount', () => {
    const { unmount } = renderHook(() => { useKeyboardInset(); });
    resizeTo({ height: 500 });
    unmount();
    expect(inset()).toBe('');
  });

  it('does nothing where the browser has no visual viewport', () => {
    vi.stubGlobal('visualViewport', null);
    renderHook(() => { useKeyboardInset(); });
    expect(inset()).toBe('');
  });
});
