import type { PdfAnnotation } from '@/db/schema';
import type { HighlightColor } from '@/theme/tokens';

// A thumbnail shows at most four colour ticks, mirroring the palette's size.
const TICK_CAP = 4;

/** Distinct highlight colours per page, in document order, capped per thumbnail. */
export const colorsByPage = (
  annotations: PdfAnnotation[],
): Record<number, HighlightColor[]> => {
  const out: Record<number, HighlightColor[]> = {};
  for (const annotation of annotations) {
    const list = (out[annotation.page] ??= []);
    if (list.length < TICK_CAP && !list.includes(annotation.color)) {
      list.push(annotation.color);
    }
  }
  return out;
};
