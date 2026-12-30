import type { Locator } from '@playwright/test';

/** Measure opaque text against the element that paints its background. */
export const textContrastRatio = (label: Locator, background: string): Promise<number> =>
  label.evaluate((el, selector) => {
    const surface = el.closest(selector);
    if (!surface) throw new Error('Missing text background');
    const luminance = (rgb: string) => {
      const [r, g, b] = (rgb.match(/\d+/g) ?? []).map((channel) => {
        const v = Number(channel) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const fg = luminance(getComputedStyle(el).color);
    const bg = luminance(getComputedStyle(surface).backgroundColor);
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
  }, background);
