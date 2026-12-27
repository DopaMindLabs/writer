import { db } from '@/db/db';
import type { Doc } from '@/db/schema';
import { invariant } from '@/lib/invariant';
import { countWords } from '@/editor/wordCount';
import { newId } from '@/lib/ids';
import { collabStore } from '@/lib/collab/collabStore';
import { seedFromLexicalJson } from '@/lib/collab/yjs/seed';
import type { PrincipalId } from 'writer-sync/core';
import {
  currentPrincipal,
  newEntityMetadata,
  touchedMetadataFields,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { readDocBodyBaseline, writeDocBodyBaseline } from './docBodyBaseline';
import { EMPTY_LEXICAL_JSON } from './emptyBody';

/**
 * The single write path for the `docs` table. Every mutation of a document —
 * creation, body edits, metadata, rename, bulk seed/restore — flows through
 * here so later stages can intercept it (CRDT seeding, cross-tab sync) in one
 * place rather than at the scattered call sites. Reads stay on `db.docs`.
 */

/**
 * Plant a document's CRDT seed so its update log is never empty at editor-open
 * time. Runs a headless editor, so it must **not** be called inside a Dexie
 * transaction — seed after the row write commits. Idempotent via `trySeed`.
 */
export const seedDocCrdt = async (docId: string, body: string): Promise<void> => {
  await collabStore.trySeed(docId, seedFromLexicalJson(docId, body));
};

/**
 * Build editor state before opening the archive transaction. The returned
 * writer joins that transaction so a failed seed rolls back the rows too.
 */
export const prepareArchiveSeeds = (docs: readonly Pick<Doc, 'id' | 'body'>[]) => {
  const seeds = docs.map(({ id, body }) => ({
    id,
    bytes: seedFromLexicalJson(id, body),
  }));
  return async (): Promise<void> => {
    for (const { id, bytes } of seeds) {
      const result = await collabStore.trySeed(id, bytes);
      invariant(result === 'seeded', 'Unexpected existing document seed');
    }
  };
};

/** Seed a batch of freshly-written docs (bulk create/import). Transaction-free. */
export const seedDocsCrdt = async (
  docs: readonly Pick<Doc, 'id' | 'body'>[],
): Promise<void> => {
  for (const doc of docs) await seedDocCrdt(doc.id, doc.body);
};

/**
 * Repair a document whose CRDT log was lost (e.g. the cloud addon cleared the
 * local-only tables on sign-out): reseed from the row body, but only if the log
 * is genuinely empty. The seed is computed by a headless editor **before** the
 * store's transaction opens, so no editor runs inside it. Returns whether it
 * planted a seed or found the log already populated.
 */
export const ensureDocCrdtSeeded = async (
  docId: string,
  body: string,
): Promise<'seeded' | 'occupied'> =>
  collabStore.reseedIfEmpty(docId, seedFromLexicalJson(docId, body));

export interface CreateDocInput {
  spaceId: string;
  sectionId: string;
  name: string;
  /** Serialized Lexical JSON; defaults to {@link EMPTY_LEXICAL_JSON}. */
  body?: string;
}

export const createDoc = async (input: CreateDocInput): Promise<Doc> => {
  invariant(input.spaceId, 'createDoc: spaceId is required');
  invariant(input.sectionId, 'createDoc: sectionId is required');
  const body = input.body ?? EMPTY_LEXICAL_JSON;
  const doc: Doc = {
    // The space a document lives in is its access scope.
    ...newEntityMetadata(input.spaceId, await currentPrincipal()),
    id: newId(),
    spaceId: input.spaceId,
    sectionId: input.sectionId,
    name: input.name,
    body,
    meta: { wordCount: countWords(body) },
    updatedAt: Date.now(),
  };
  await db.transaction('rw', db.docs, db.meta, async () => {
    await db.docs.add(doc);
    await writeDocBodyBaseline(doc.id, doc.body);
  });
  await seedDocCrdt(doc.id, doc.body);
  return doc;
};

/** Bulk-write fully-formed rows (import/seed): each row is stored verbatim. */
export const createDocs = async (docs: Doc[]): Promise<void> => {
  if (docs.length === 0) return;
  await db.transaction('rw', db.docs, db.meta, async () => {
    await db.docs.bulkPut(docs);
    for (const doc of docs) await writeDocBodyBaseline(doc.id, doc.body);
  });
};

/** Replace existing rows by id (space archive restore). */
export const restoreDocs = async (docs: Doc[]): Promise<void> => {
  if (docs.length === 0) return;
  await db.transaction('rw', db.docs, db.meta, async () => {
    await db.docs.bulkPut(docs);
    for (const doc of docs) await writeDocBodyBaseline(doc.id, doc.body);
  });
};

export const renameDoc = async (docId: string, name: string): Promise<void> => {
  invariant(docId, 'renameDoc: docId is required');
  const next = name.trim();
  if (!next) return;
  await db.docs.update(docId, {
    name: next,
    updatedAt: Date.now(),
    ...touchedMetadataFields(await currentPrincipal()),
  });
};

export const updateDocBody = async (
  docId: string,
  serialized: string,
): Promise<void> => {
  invariant(docId, 'updateDocBody: docId is required');
  const touched = touchedMetadataFields(await currentPrincipal());
  await db.transaction('rw', db.docs, db.meta, async () => {
    // Applying a peer's body to an open editor can schedule an autosave.
    // An echo must neither become a local edit nor produce another sync frame.
    const stored = await db.docs.get(docId);
    if (!stored) return;
    if (stored.body === serialized && await readDocBodyBaseline(docId) === serialized) return;
    await db.docs.update(docId, {
      body: serialized,
      updatedAt: Date.now(),
      'meta.wordCount': countWords(serialized),
      ...touched,
    });
    await writeDocBodyBaseline(docId, serialized, 'edit');
  });
};

/**
 * Record that a pulled `docs.body` was accepted into the local CRDT, updating the
 * body-provenance baseline **without** pretending it was a local mutation (no
 * `updatedAt` bump). Call only after the CRDT restore/reseed has succeeded.
 */
export const acceptPulledDocBody = async (
  docId: string,
  body: string,
): Promise<void> => {
  invariant(docId, 'acceptPulledDocBody: docId is required');
  await writeDocBodyBaseline(docId, body);
};

export const updateDocTypography = async (
  docId: string,
  patch: Partial<Pick<Doc, 'editorFont' | 'editorSize'>>,
): Promise<void> => {
  invariant(docId, 'updateDocTypography: docId is required');
  await db.docs.update(docId, {
    ...patch,
    updatedAt: Date.now(),
    ...touchedMetadataFields(await currentPrincipal()),
  });
};

export const updateDocMeta = async (
  docId: string,
  meta: Partial<Doc['meta']>,
): Promise<void> => {
  invariant(docId, 'updateDocMeta: docId is required');
  const changes: Record<string, unknown> = {
    updatedAt: Date.now(),
    ...touchedMetadataFields(await currentPrincipal()),
  };
  for (const [key, value] of Object.entries(meta)) {
    changes[`meta.${key}`] = value;
  }
  await db.docs.update(docId, changes);
};

export const setDocStatus = async (
  docId: string,
  status: string,
): Promise<void> => {
  await updateDocMeta(docId, { status });
};

const orderKey = (doc: Doc): number => doc.order ?? Number.MAX_SAFE_INTEGER;

const sortByOrder = (docs: Doc[]): Doc[] =>
  [...docs].sort((a, b) => orderKey(a) - orderKey(b));

/**
 * Write dense 0..n-1 `order` to a list already in its intended sequence. Rows
 * whose order already matches are left untouched, and each row that changes
 * mints its own mutation metadata: the operation journal keys frames by
 * mutation id, so two rows must never share one.
 */
const writeDenseOrder = async (
  docs: Doc[],
  principal: PrincipalId,
): Promise<void> => {
  for (let i = 0; i < docs.length; i += 1) {
    if (docs[i].order === i) continue;
    await db.docs.update(docs[i].id, {
      order: i,
      ...touchedMetadataFields(principal),
    });
  }
};

const sectionDocsExcept = async (
  sectionId: string,
  excludeId: string,
): Promise<Doc[]> =>
  sortByOrder(
    (await db.docs.where('sectionId').equals(sectionId).toArray()).filter(
      (d) => d.id !== excludeId,
    ),
  );

export interface MoveDocInput {
  docId: string;
  toSectionId: string;
  /** Insertion index within the target section (clamped to its bounds). */
  toIndex: number;
}

/**
 * Move a document to a position within a section — reordering in place when the
 * target section is its own, or relocating it across sections. Both the target
 * and (on a cross-section move) the source section are renumbered densely. Only
 * `sectionId` and `order` change; `updatedAt` is left alone so a reorder is not
 * mistaken for a content edit.
 */
export const moveDoc = async (input: MoveDocInput): Promise<void> => {
  invariant(input.docId, 'moveDoc: docId is required');
  invariant(input.toSectionId, 'moveDoc: toSectionId is required');
  const principal = await currentPrincipal();
  await db.transaction('rw', db.docs, async () => {
    const doc = await db.docs.get(input.docId);
    if (!doc) return;
    const fromSectionId = doc.sectionId;
    const target = await sectionDocsExcept(input.toSectionId, input.docId);
    const index = Math.max(0, Math.min(input.toIndex, target.length));
    target.splice(index, 0, doc);
    if (fromSectionId !== input.toSectionId) {
      await db.docs.update(input.docId, {
        sectionId: input.toSectionId,
        ...touchedMetadataFields(principal),
      });
    }
    await writeDenseOrder(target, principal);
    if (fromSectionId !== input.toSectionId) {
      await writeDenseOrder(
        await sectionDocsExcept(fromSectionId, input.docId),
        principal,
      );
    }
  });
};
