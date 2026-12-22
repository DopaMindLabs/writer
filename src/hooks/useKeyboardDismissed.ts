import { useEffect, useRef } from 'react';

/** Smaller changes are browser bars sliding away, not a keyboard. */
const KEYBOARD_MIN_PX = 120;

/**
 * Calls back when an on-screen keyboard closes. Android's back gesture hides
 * the keyboard without blurring the text, so focus alone cannot tell.
 */
export const useKeyboardDismissed = (onDismiss: () => void): void => {
  const latest = useRef(onDismiss);
  useEffect(() => { latest.current = onDismiss; });

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;
    // The keyboard slides over many frames, so both moves are measured against
    // the extremes seen rather than between neighbouring events.
    let { width, height: tallest, height: shortest, height: previous } = viewport;
    let keyboardOpen = false;
    const onResize = () => {
      if (viewport.width !== width) {
        ({ width, height: tallest, height: shortest, height: previous } = viewport);
        keyboardOpen = false;
        return;
      }
      const { height } = viewport;
      const shrinking = height < previous;
      previous = height;
      tallest = Math.max(tallest, height);
      if (!keyboardOpen) {
        keyboardOpen = shrinking && tallest - height >= KEYBOARD_MIN_PX;
        shortest = height;
        return;
      }
      shortest = Math.min(shortest, height);
      if (height - shortest < KEYBOARD_MIN_PX) return;
      keyboardOpen = false;
      latest.current();
    };
    viewport.addEventListener('resize', onResize);
    return () => { viewport.removeEventListener('resize', onResize); };
  }, []);
};
