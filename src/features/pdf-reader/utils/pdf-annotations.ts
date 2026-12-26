import { db } from '@/core/database/db';
import { newId } from '@/shared/utils/newId';
import { invariant } from '@/shared/utils/invariant';
import type { PdfAnnotation, PdfAnnotationKind, PdfRect } from '@/core/database/schema';
import type { HighlightColor } from '@/app/theme/tokens';
import type { PdfSelectionCapture } from '@dopamindlabs/writer-pdf/annotations';
import { trimRects, rectsOverlap } from '@dopamindlabs/writer-pdf/annotations';
import { getProfile } from '@/core/profile/profile';

interface SplitPlan {
  /** Marks the new highlight fully covers — removed; their notes can be inherited. */
  removed: PdfAnnotation[];
  /** Marks it partly covers — trimmed to the rects the new highlight leaves behind. */
  trimmed: { id: string; rects: PdfRect[] }[];
}

/**
 * Plans the overlap split (macOS-Preview-style recolour): a new highlight claims
 * the region it overlaps, and each same-kind mark underneath keeps only the rects
 * the new one does not cover. A mark trimmed to nothing was fully covered and is
 * removed; one with rects left is trimmed in place. This replaces the old
 * bounding-box "supersede over 50%" rule, so extending or recolouring part of a
 * highlight no longer wipes the rest.
 */
const planSplit = (
  existing: PdfAnnotation[],
  kind: PdfAnnotationKind,
  page: number,
  newRects: PdfRect[],
): SplitPlan => {
  const removed: PdfAnnotation[] = [];
  const trimmed: { id: string; rects: PdfRect[] }[] = [];
  for (const mark of existing) {
    if (mark.kind !== kind || mark.page !== page || !rectsOverlap(mark.rects, newRects)) continue;
    const remaining = trimRects(mark.rects, newRects);
    if (remaining.length === 0) removed.push(mark);
    else trimmed.push({ id: mark.id, rects: remaining });
  }
  return { removed, trimmed };
};

// A single replacement can edit its note. A sweep across several marks must
// carry every covered note forward, even when the new selection has a note.
const mergedNote = (removed: PdfAnnotation[], input?: string): string | undefined => {
  const explicit = input?.trim();
  if (removed.length <= 1) {
    if (explicit) return explicit;
    return removed[0]?.note;
  }
  const notes = removed
    .sort((a, b) => a.createdAt - b.createdAt)
    .map((mark) => mark.note)
    .filter(Boolean);
  if (explicit) notes.unshift(explicit);
  return notes.join('\n\n') || undefined;
};

export const addPdfHighlight = async (input: {
  mediaId: string;
  spaceId: string;
  capture: PdfSelectionCapture;
  color: HighlightColor;
  /** Defaults to `highlight`; the selection strip also writes underline/strikethrough. */
  kind?: PdfAnnotationKind;
  note?: string;
}): Promise<PdfAnnotation> => {
  invariant(input.mediaId.length > 0, 'addPdfHighlight: mediaId required');
  invariant(input.spaceId.length > 0, 'addPdfHighlight: spaceId required');
  invariant(input.capture.rects.length > 0, 'addPdfHighlight: rects required');
  const { authorId } = await getProfile();
  const now = Date.now();
  const kind = input.kind ?? 'highlight';

  const existing = await db.pdfAnnotations.where('mediaId').equals(input.mediaId).toArray();
  const { removed, trimmed } = planSplit(existing, kind, input.capture.page, input.capture.rects);

  const note = mergedNote(removed, input.note);

  const annotation: PdfAnnotation = {
    id: newId(),
    mediaId: input.mediaId,
    spaceId: input.spaceId,
    kind,
    page: input.capture.page,
    rects: input.capture.rects,
    quote: input.capture.quote,
    color: input.color,
    ...(note ? { note } : {}),
    author: authorId,
    createdAt: now,
    updatedAt: now,
  };

  await db.transaction('rw', db.pdfAnnotations, async () => {
    if (removed.length > 0) await db.pdfAnnotations.bulkDelete(removed.map((a) => a.id));
    await Promise.all(
      trimmed.map((mark) => db.pdfAnnotations.update(mark.id, { rects: mark.rects, updatedAt: now })),
    );
    await db.pdfAnnotations.add(annotation);
  });
  return annotation;
};

export const listPdfAnnotations = async (
  mediaId: string,
): Promise<PdfAnnotation[]> => {
  const items = await db.pdfAnnotations.where('mediaId').equals(mediaId).toArray();
  return items.sort((a, b) => a.page - b.page || a.createdAt - b.createdAt);
};

/**
 * Highlight counts for every annotated media item in a space, from a single
 * indexed `spaceId` query reduced in memory — never one query per row, so the
 * library list scales with the space, not the row count. Media items with no
 * highlights are simply absent from the map (the row reads them as zero).
 */
export const countPdfAnnotationsBySpace = async (
  spaceId: string,
): Promise<Map<string, number>> => {
  const rows = await db.pdfAnnotations.where('spaceId').equals(spaceId).toArray();
  const counts = new Map<string, number>();
  for (const row of rows) {
    counts.set(row.mediaId, (counts.get(row.mediaId) ?? 0) + 1);
  }
  return counts;
};

export const setPdfAnnotationColor = async (
  id: string,
  color: HighlightColor,
): Promise<void> => {
  await db.pdfAnnotations.update(id, { color, updatedAt: Date.now() });
};

export const setPdfAnnotationNote = async (
  id: string,
  note: string,
): Promise<void> => {
  const trimmed = note.trim();
  const updatedAt = Date.now();
  // Read-then-put (not a cursor `modify`, which bypasses the encryption
  // middleware): Dexie's object-form update ignores `undefined`, so an empty
  // note is cleared by omitting the key on the row that is written back.
  const existing = await db.pdfAnnotations.get(id);
  if (!existing) return;
  const next = { ...existing, updatedAt };
  if (trimmed === '') delete next.note;
  else next.note = trimmed;
  await db.pdfAnnotations.put(next);
};

export const deletePdfAnnotation = async (id: string): Promise<void> => {
  await db.pdfAnnotations.delete(id);
};
