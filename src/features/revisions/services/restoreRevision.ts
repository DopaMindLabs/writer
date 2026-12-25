import { db } from '@/core/database/db';
import { invariant } from '@/shared/utils/invariant';
import { getEditorHandle } from '@/core/collaboration/editorRegistry';
import {
  currentPrincipal,
  touchedMetadataFields,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { createRevision } from './createRevision';
import { isParseableBody } from '@/features/revisions/utils/lexicalJsonToPlainText';

export interface RestoreRevisionOpts {
  label?: string;
  now?: () => number;
}

export const restoreRevision = async (
  docId: string,
  revisionId: string,
  opts: RestoreRevisionOpts = {},
): Promise<void> => {
  const now = opts.now ?? Date.now;
  const touched = touchedMetadataFields(await currentPrincipal());
  let restoredBody = '';

  // `db.meta` joins the transaction because the nested createRevision resolves
  // the current principal from the profile, which lives in the meta table.
  await db.transaction('rw', db.revisions, db.docs, db.meta, async () => {
    const target = await db.revisions.get(revisionId);
    invariant(target, () => `revision ${revisionId} not found`);
    invariant(
      target.docId === docId,
      () => `revision ${revisionId} does not belong to doc ${docId}`,
    );
    invariant(
      isParseableBody(target.body),
      () => `revision ${revisionId} body is corrupt and cannot be restored`,
    );

    const doc = await db.docs.get(docId);
    invariant(doc, () => `doc ${docId} not found`);

    await createRevision(docId, doc.body, {
      kind: 'manual',
      label: opts.label ?? 'pre-restore',
      now,
    });

    await db.docs.update(docId, {
      body: target.body,
      updatedAt: now(),
      meta: { ...doc.meta, wordCount: target.wordCount },
      ...touched,
    });
    restoredBody = target.body;
  });

  // Replay the restored body through the live editor so the mounted document
  // reflects the change and it flows into the CRDT (persisted + broadcast).
  // Await it so the call resolves only once that write has actually landed.
  const handle = getEditorHandle(docId);
  invariant(handle, () => `no live editor is mounted for doc ${docId}`);
  await handle.restoreBody(restoredBody);
};
