import { db } from '@/db/db';

/**
 * The local-only record of the exact `docs.body` this device last wrote, kept in
 * the `meta` table. Reconciliation uses it as body provenance: a row that still
 * equals its baseline was written here (any CRDT divergence is unsaved local
 * keystrokes), while a row that differs was changed under us — Dexie Cloud writes
 * `docs.body` directly and never touches this marker, so a mismatch means a pull.
 * This replaces comparing wall clocks from different devices, which clock skew
 * could invert. Written transactionally with the row it describes.
 */
export const docBodyBaselineKey = (docId: string): string =>
  `doc-body-baseline:${docId}`;

/** An autosaved edit can still be unknown to a peer that was offline. */
export const readDocBodyProvenance = async (
  docId: string,
): Promise<{ body: string | null; editedHere: boolean }> => {
  const row = await db.meta.get(docBodyBaselineKey(docId));
  return {
    body: typeof row?.value === 'string' ? row.value : null,
    editedHere: row?.docBodyEditedHere === true,
  };
};

export const readDocBodyBaseline = async (docId: string): Promise<string | null> =>
  (await readDocBodyProvenance(docId)).body;

export const writeDocBodyBaseline = async (
  docId: string,
  body: string,
  source: 'baseline' | 'edit' = 'baseline',
): Promise<void> => {
  await db.meta.put({
    key: docBodyBaselineKey(docId),
    value: body,
    ...(source === 'edit' ? { docBodyEditedHere: true } : {}),
  });
};

export const deleteDocBodyBaseline = async (docId: string): Promise<void> => {
  await db.meta.delete(docBodyBaselineKey(docId));
};
