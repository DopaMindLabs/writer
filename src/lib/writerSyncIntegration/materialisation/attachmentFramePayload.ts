import type { SyncAttachmentChunk } from '@/core/database/schema';
import type { LoremDB } from '@/core/database/LoremDB';
import { contentOf } from './attachmentCiphertext';
import { invariant } from '@/shared/utils/invariant';
import { keyIdOf } from '@/lib/cloud/crypto/envelope';
import { chunkedBlobFieldFor } from '@/lib/writerSyncIntegration/writerTablePolicy';
import {
  openAttachmentContent,
  type AttachmentContentBinding,
  sealAttachmentContent,
  toBase64,
  type SyncKeyRing,
} from 'writer-sync/crypto';
import {
  buildChunkManifest,
  TRANSFER_CHUNK_BYTES,
} from 'writer-sync/operations';
import type { AttachmentChunkManifest } from 'writer-sync/operations';
import { isJournalledRow, type JournalledRow } from './journalledRow';

/**
 * The row payload an operation frame seals, plus the separately persisted
 * ciphertext pieces the payload's manifest names.
 */
export interface PreparedFramePayload {
  row: JournalledRow;
  chunks: SyncAttachmentChunk[];
}

const chunkRows = (options: {
  keyId: string;
  accessScopeId: string;
  attachmentId: string;
  content: Uint8Array;
  manifest: AttachmentChunkManifest;
}): SyncAttachmentChunk[] =>
  Array.from({ length: options.manifest.chunkCount }, (_unused, index) => ({
    attachmentId: options.attachmentId,
    keyId: options.keyId,
    index,
    accessScopeId: options.accessScopeId,
    bytes: toBase64(
      options.content.subarray(
        index * options.manifest.chunkBytes,
        (index + 1) * options.manifest.chunkBytes,
      ),
    ),
  }));

/** Preserve the ciphertext already promised to peers for an unchanged attachment. */
const retainedContent = async (options: {
  db: LoremDB;
  ring: SyncKeyRing;
  binding: AttachmentContentBinding;
  content: Uint8Array;
}): Promise<Uint8Array | null> => {
  const { db, ring, binding, content } = options;
  const rows = await db.syncAttachmentChunks.where('attachmentId').equals(binding.entityId).toArray();
  if (!rows.length || rows.some((row) => row.accessScopeId !== binding.accessScopeId)) return null;
  try {
    const sealed = contentOf(rows);
    const opened = await openAttachmentContent({ ring, binding, sealed });
    return opened.length === content.length && opened.every((byte, i) => byte === content[i])
      ? sealed : null;
  } catch {
    // Partial, damaged or rotated ciphertext cannot represent the current blob.
    return null;
  }
};

/**
 * Replace a configured binary field with a manifest over ciphertext.
 *
 * Tables without a chunked field pass through untouched. The returned chunks
 * are already encrypted and safe for any provider to carry verbatim.
 */
export const prepareFramePayload = async (options: {
  rebuildFrom?: LoremDB;
  entityTable: string;
  row: JournalledRow;
  ring: SyncKeyRing;
}): Promise<PreparedFramePayload> => {
  const { entityTable, row, ring } = options;
  const blobField = chunkedBlobFieldFor(entityTable);
  if (blobField === undefined) return { row, chunks: [] };
  const blob = row[blobField];
  invariant(
    blob instanceof Blob,
    () => `${entityTable}.${blobField} must be a Blob before framing`,
  );
  const binding = {
    accessScopeId: row.accessScopeId,
    entityTable,
    entityId: row.id,
    keyId: keyIdOf(ring),
    epoch: ring.epoch,
  };
  const content = new Uint8Array(await blob.arrayBuffer());
  const retained = options.rebuildFrom
    ? await retainedContent({ db: options.rebuildFrom, ring, binding, content })
    : null;
  const sealed = retained ?? await sealAttachmentContent({ ring, binding, content });
  const manifest = await buildChunkManifest({
    attachmentId: row.id,
    content: sealed,
    chunkBytes: TRANSFER_CHUNK_BYTES,
  });
  const withoutBlob = Object.fromEntries(
    Object.entries(row).filter(([field]) => field !== blobField),
  );
  const framedRow = { ...withoutBlob, blobRef: manifest };
  invariant(
    isJournalledRow(framedRow),
    () => `${entityTable} lost replication metadata while framing its blob`,
  );
  return {
    row: framedRow,
    chunks: retained ? [] : chunkRows({
      keyId: binding.keyId,
      accessScopeId: row.accessScopeId,
      attachmentId: row.id,
      content: sealed,
      manifest,
    }),
  };
};
