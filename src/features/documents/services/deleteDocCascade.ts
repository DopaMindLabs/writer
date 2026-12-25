import { db } from '@/core/database/db';
import type { LoremDB } from '@/core/database/LoremDB';
import { invariant } from '@/shared/utils/invariant';
import { collabStore } from '@/core/collaboration/collabStore';
import {
  currentPrincipal,
  touchedMetadataFields,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { docBodyBaselineKey } from './docBodyBaseline';

/**
 * Permanently delete a single document and everything keyed to it: its
 * annotations, its revision history, and its collaborative CRDT state. Brain
 * Space notes that linked to the document are *unlinked* (not deleted — a note
 * is independent content) so they no longer open a dead document route.
 *
 * The relational rows are removed in one transaction (doc row last so the
 * cascade is atomic), then the CRDT log and seed marker are cleared through the
 * store. The doc row is gone before the CRDT cleanup, so an interruption leaves
 * only harmless orphan update rows — never a live doc with a dead/empty log.
 */
export const deleteDocCascade = async (
  docId: string,
  database: LoremDB = db,
): Promise<void> => {
  invariant(docId, 'deleteDocCascade: docId is required');
  const principal = await currentPrincipal();
  await database.transaction(
    'rw',
    [
      database.docs,
      database.annotations,
      database.revisions,
      database.notes,
      database.meta,
    ],
    async () => {
      await database.annotations.where('docId').equals(docId).delete();
      await database.revisions.where('docId').equals(docId).delete();
      await database.meta.delete(docBodyBaselineKey(docId));
      // linkedDocId is unindexed — and encrypted under cloud sync, so a cursor
      // filter would not see it. Read the notes decrypted, then re-put the ones
      // that pointed at the deleted doc with the link cleared.
      const linked = (await database.notes.toArray()).filter(
        (note) => note.linkedDocId === docId,
      );
      // Each unlink is its own logical mutation — the operation journal keys
      // frames by mutation id, so every touched note mints a fresh one.
      await Promise.all(
        linked.map((note) =>
          database.notes.put({
            ...note,
            linkedDocId: undefined,
            ...touchedMetadataFields(principal),
          }),
        ),
      );
      await database.docs.delete(docId);
    },
  );
  await collabStore.deleteDoc(docId);
};
