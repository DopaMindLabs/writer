import { renderHook } from '@/test/test-utils';
import { useKeyboardDismissed } from './useKeyboardDismissed';

class FakeViewport extends EventTarget {
  width = 390;
  height = 800;
}

describe('useKeyboardDismissed', () => {
  let viewport: FakeViewport;

  beforeEach(() => {
    viewport = new FakeViewport();
    vi.stubGlobal('visualViewport', viewport);
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  const resizeTo = (next: Partial<Pick<FakeViewport, 'width' | 'height'>>) => {
    Object.assign(viewport, next);
    viewport.dispatchEvent(new Event('resize'));
  };

  it('calls back once when the keyboard slides away', () => {
    const onDismiss = vi.fn();
    renderHook(() => { useKeyboardDismissed(onDismiss); });
    [700, 500, 560, 660, 800].forEach((height) => { resizeTo({ height }); });
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('ignores opening, small changes and rotation', () => {
    const onDismiss = vi.fn();
    renderHook(() => { useKeyboardDismissed(onDismiss); });
    resizeTo({ height: 740 });
    resizeTo({ height: 800 });
    resizeTo({ width: 800, height: 390 });
    resizeTo({ width: 390, height: 800 });
    resizeTo({ height: 500 });
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('does nothing where the browser has no visual viewport', () => {
    vi.stubGlobal('visualViewport', null);
    const onDismiss = vi.fn();
    renderHook(() => { useKeyboardDismissed(onDismiss); });
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
