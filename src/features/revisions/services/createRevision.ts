import { db } from '@/core/database/db';
import { newId } from '@/shared/utils/ids';
import { invariant } from '@/shared/utils/invariant';
import type { Revision, RevisionKind } from '@/core/database/schema';
import {
  currentPrincipal,
  newEntityMetadata,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { countWords, lexicalJsonToPlainText } from '@/features/revisions/utils/lexicalJsonToPlainText';

export const MAX_AUTO_REVISIONS_PER_DOC = 30;

export const AUTO_REVISION_MIN_INTERVAL_MS = 5 * 60_000;

export interface CreateRevisionOpts {
  kind: RevisionKind;
  label?: string;
  pinned?: boolean;
  now?: () => number;
}

const pruneAutoRevisions = async (docId: string): Promise<void> => {
  // `pinned` is unindexed — and encrypted under cloud sync, so a cursor filter
  // would not see it. Read the doc's revisions decrypted, then filter in memory.
  const autos = (await db.revisions.where('docId').equals(docId).toArray()).filter(
    (r) => r.kind === 'auto' && !r.pinned,
  );

  const staleIds = autos
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(MAX_AUTO_REVISIONS_PER_DOC)
    .map((r) => r.id);

  if (staleIds.length > 0) {
    await db.revisions.bulkDelete(staleIds);
  }
};

export const createRevision = async (
  docId: string,
  body: string,
  opts: CreateRevisionOpts,
): Promise<Revision> => {
  const now = opts.now ?? Date.now;
  const text = lexicalJsonToPlainText(body);
  // A revision shares the access scope of the document it snapshots.
  const doc = await db.docs.get(docId);
  invariant(doc, 'createRevision: document not found');
  const revision: Revision = {
    ...newEntityMetadata(doc.accessScopeId, await currentPrincipal()),
    id: newId(),
    docId,
    body,
    text,
    wordCount: countWords(text),
    kind: opts.kind,
    label: opts.label,
    pinned: opts.pinned,
    createdAt: now(),
  };

  await db.transaction('rw', db.revisions, async () => {
    await db.revisions.put(revision);
    if (revision.kind === 'auto') {
      await pruneAutoRevisions(docId);
    }
  });
  return revision;
};
