import { useEffect } from 'react';

/** Smaller gaps are browser bars sliding away, not a keyboard. */
const KEYBOARD_MIN_PX = 120;

const readInset = (viewport: VisualViewport): number => {
  // A pinch-zoomed page also has a short visual viewport, with no keyboard.
  if (viewport.scale > 1.01) return 0;
  const covered = window.innerHeight - viewport.height;
  return covered >= KEYBOARD_MIN_PX ? Math.round(covered) : 0;
};

/**
 * Publishes `--keyboard-inset`, the height an on-screen keyboard covers when
 * the browser leaves the layout at full height (iOS). The root and every sheet
 * subtract it, so nothing sits behind the keys.
 */
export const useKeyboardInset = (): void => {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;
    const root = document.documentElement;
    const update = () => {
      const inset = readInset(viewport);
      root.style.setProperty('--keyboard-inset', `${String(inset)}px`);
      // iOS pans the page to reveal the caret; the shorter root already does.
      if (inset > 0 && viewport.offsetTop > 0) window.scrollTo(0, 0);
    };
    update();
    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
      root.style.removeProperty('--keyboard-inset');
    };
  }, []);
};
