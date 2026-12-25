import { contentOf } from '@/core/sync/materialisation/attachmentCiphertext';
import type { LoremDB } from '@/core/database/LoremDB';
import type { SyncAttachmentChunk } from '@/core/database/schema';
import { appLogger } from '@/core/logging/appLogger';
import { invariant } from '@/shared/utils/invariant';
import { deviceKeyProvider } from '@/core/cloud/crypto/keyStore';
import { hasAccessScope, openJournalledPut } from '@/core/sync/materialisation/journalledRow';
import { manifestOf } from '@/core/sync/materialisation/attachmentFrameMaterialiser';
import { fromBase64, toBase64, type ScopeKeyResolver } from 'writer-sync/crypto';
import {
  buildChunkManifest,
  compareOperations,
  createAttachmentTransfer,
  TRANSFER_CHUNK_BYTES,
  verifyChunk,
  type AttachmentChunkManifest,
  type CatchUpAttachments,
  type EncryptedSyncFrame,
} from 'writer-sync/operations';
import { chunkedBlobFieldFor, journalledTables } from '@/core/sync/metadata/writerTablePolicy';
import { admittedFrame, requireJournalledTable } from '@/core/sync/materialisation/frameAdmission';
import { sweepUnappliedFrames } from '@/core/sync/materialisation/frameIngestion';
import { createWriterFrameVerifier } from '@/core/sync/materialisation/writerFrameVerifier';

const chunkedTables = journalledTables().filter((table) => chunkedBlobFieldFor(table) !== undefined);

/** The chunk key has no table component. Only offer ids with one unambiguous owner. */
const attachmentScopes = async (db: LoremDB, ids: string[]): Promise<(string | undefined)[]> => {
  const rows = await Promise.all(chunkedTables.map((table) => requireJournalledTable(db, table).bulkGet(ids)));
  return ids.map((_, index) => {
    const owners = rows.map((table) => table[index]).filter((row) => row !== undefined);
    const [owner] = owners;
    return owners.length === 1 && hasAccessScope(owner) ? owner.accessScopeId : undefined;
  });
};

/**
 * The attachment's latest admitted operation, in convergence order. Chunk rows
 * hold one ciphertext per attachment, and it is this operation's: a scope move
 * reseals the bytes under the destination while the source frame stays
 * journalled, and journal key order says nothing about which of the two came
 * last. Only a frame materialisation would admit counts — one a provider merely
 * wrote must not decide which chunks are kept or how they are labelled.
 */
const latestFrameFor = async (
  db: LoremDB,
  attachmentId: string,
): Promise<EncryptedSyncFrame | undefined> => {
  const candidates = await db.syncOperations
    .where('[entityTable+entityId]')
    .anyOf(chunkedTables.map((table) => [table, attachmentId]))
    .toArray();
  const verifySignature = createWriterFrameVerifier(db);
  const admitted: EncryptedSyncFrame[] = [];
  for (const candidate of candidates) {
    const frame = await admittedFrame({ db, candidate, verifySignature });
    if (frame) admitted.push(frame);
  }
  if (new Set(admitted.map((frame) => frame.entityTable)).size > 1) return undefined;
  return admitted.sort(compareOperations).at(-1);
};

interface ChunkStoreOptions {
  resolver?: ScopeKeyResolver;
  accessScopeId?: string;
}

interface Binding {
  keyId: string;
  accessScopeId: string;
  manifest: AttachmentChunkManifest;
}

const sameManifest = (expected: AttachmentChunkManifest, offered: AttachmentChunkManifest): boolean =>
  expected.attachmentId === offered.attachmentId &&
  expected.contentHash === offered.contentHash &&
  expected.chunkBytes === offered.chunkBytes &&
  expected.totalBytes === offered.totalBytes &&
  expected.chunkCount === offered.chunkCount &&
  expected.chunkHashes.every((hash, index) => hash === offered.chunkHashes[index]);

const bindingFor = async (
  db: LoremDB,
  manifest: AttachmentChunkManifest,
  options: ChunkStoreOptions,
): Promise<Binding | null> => {
  const { attachmentId } = manifest;
  const frame = await latestFrameFor(db, attachmentId);
  if (frame?.kind !== 'put') return null;
  const { accessScopeId } = frame;
  if (options.accessScopeId !== undefined && options.accessScopeId !== accessScopeId) return null;
  const ring = (options.resolver ?? deviceKeyProvider).keyFor({
    accessScopeId, table: frame.entityTable, primaryKey: attachmentId, operation: 'read',
  });
  if (!ring) return null;
  try {
    const row = await openJournalledPut(ring, frame);
    const expected = manifestOf(row.blobRef);
    if (!sameManifest(expected, manifest)) return null;
    return { accessScopeId, keyId: frame.keyId, manifest: expected };
  } catch {
    // An unreadable or malformed reference cannot authorise a transfer.
    return null;
  }
};

const heldChunkIndices = async (
  db: LoremDB,
  binding: Binding | undefined,
): Promise<ReadonlySet<number>> => {
  invariant(binding, 'chunk lookup requires an accepted offer');
  const { accessScopeId, manifest } = binding;
  const rows = await db.syncAttachmentChunks.where('attachmentId').equals(manifest.attachmentId).toArray();
  const held = new Set<number>();
  for (const row of rows) {
    if (row.accessScopeId !== accessScopeId) continue;
    try {
      await verifyChunk({ manifest, index: row.index, bytes: fromBase64(row.bytes) });
      held.add(row.index);
    } catch {
      // A stale or damaged chunk is a gap to fetch again.
    }
  }
  return held;
};

const groupsOf = (
  rows: readonly SyncAttachmentChunk[],
): Map<string, SyncAttachmentChunk[]> => {
  const groups = new Map<string, SyncAttachmentChunk[]>();
  for (const row of rows) {
    const held = groups.get(row.attachmentId) ?? [];
    held.push(row);
    groups.set(row.attachmentId, held);
  }
  return groups;
};

const manifestsForScopes = async (
  db: LoremDB,
  accessScopeIds: readonly string[],
) => {
  if (accessScopeIds.length === 0) return [];
  const rows = await db.syncAttachmentChunks
    .where('accessScopeId')
    .anyOf([...accessScopeIds])
    .toArray();
  const groups = groupsOf(rows);
  const attachmentIds = [...groups.keys()];
  const scopes = await attachmentScopes(db, attachmentIds);
  const manifests = await Promise.all(
    attachmentIds.map(async (attachmentId, index) => {
      const scope = scopes[index];
      if (!scope || !accessScopeIds.includes(scope)) return null;
      const chunks = groups.get(attachmentId);
      invariant(chunks, 'attachment chunk group disappeared');
      if (chunks.some((row) => row.accessScopeId !== scope)) return null;
      // Skipped by name rather than thrown: one partial or poisoned attachment
      // must not block the whole catalogue.
      try {
        return await buildChunkManifest({
          attachmentId,
          content: contentOf(chunks),
          chunkBytes: TRANSFER_CHUNK_BYTES,
        });
      } catch (error) {
        appLogger.warn('attachment skipped from the offer catalogue', {
          attachmentId,
          error,
        });
        return null;
      }
    }),
  );
  return manifests.filter((manifest) => manifest !== null);
};

/**
 * The manifest for one attachment on a link carrying `accessScopeId`, or `null`
 * when this device cannot serve it there — no chunks held, the domain row gone,
 * or either one belonging to another scope. A moved attachment's ciphertext is
 * sealed for its destination, and a link offers only what its scope carries, as
 * catch-up does. A partial or poisoned chunk set throws, and the caller decides
 * what one bad attachment costs: a live offer names it and moves on rather than
 * letting it block a whole scope.
 */
export const manifestForAttachment = async (options: {
  db: LoremDB;
  attachmentId: string;
  accessScopeId: string;
}) => {
  const { db, attachmentId, accessScopeId } = options;
  const rows = await db.syncAttachmentChunks
    .where('attachmentId')
    .equals(attachmentId)
    .toArray();
  if (rows.length === 0) return null;
  if (rows.some((row) => row.accessScopeId !== accessScopeId)) return null;
  const [scope] = await attachmentScopes(db, [attachmentId]);
  if (scope !== accessScopeId) return null;
  return buildChunkManifest({
    attachmentId,
    content: contentOf(rows),
    chunkBytes: TRANSFER_CHUNK_BYTES,
  });
};

/**
 * Writer's durable implementation of the provider-neutral attachment ports.
 *
 * Chunk rows are shared by cloud and peer providers. A completed transfer
 * merely wakes the ordinary frame sweep; that one inbox-guarded path remains
 * responsible for opening the ciphertext and creating the domain Blob.
 */
export const createAttachmentChunkStore = (db: LoremDB, options: ChunkStoreOptions = {}): CatchUpAttachments => ({
  manifestsForScopes: (accessScopeIds) =>
    manifestsForScopes(db, accessScopeIds),
  create: (sends) => {
    // Each offer binds its attachment to the latest admitted operation once,
    // and every chunk that transfer saves is labelled from that binding: an
    // attachment runs to thousands of chunks, and reading and verifying its
    // history again for each one would let one valid offer stall the session.
    // An operation journalled mid-transfer is picked up by the next offer,
    // which binds afresh and fetches again whatever the superseded one labelled.
    // A binding lasts until its offer settles, whatever became of it: one
    // already held starts no transfer, and a long-lived link offers many.
    const bound = new Map<string, Binding>();
    return createAttachmentTransfer({
      ...sends,
      acceptManifest: async (manifest) => {
        const binding = await bindingFor(db, manifest, options);
        if (!binding) return false;
        bound.set(manifest.attachmentId, binding);
        return true;
      },
      heldChunkIndices: (attachmentId) => heldChunkIndices(db, bound.get(attachmentId)),
      readChunk: async ({ attachmentId, index }) => {
        const row = await db.syncAttachmentChunks.get([attachmentId, index]);
        if (options.accessScopeId !== undefined && row?.accessScopeId !== options.accessScopeId) return undefined;
        return row === undefined ? undefined : fromBase64(row.bytes);
      },
      saveChunk: async ({ attachmentId, index, bytes }) => {
        const latest = bound.get(attachmentId);
        invariant(latest, () => `attachment ${attachmentId} has no accepted offer`);
        await db.syncAttachmentChunks.put({
          attachmentId,
          index,
          accessScopeId: latest.accessScopeId,
          keyId: latest.keyId,
          bytes: toBase64(bytes),
        });
      },
      saveAttachment: async () => {
        await sweepUnappliedFrames(db);
      },
      onRejected: (attachmentId, reason) => {
        appLogger.warn('refused an attachment from a peer', {
          attachmentId,
          reason,
        });
      },
      onSettled: (attachmentId) => {
        bound.delete(attachmentId);
      },
    });
  },
});
