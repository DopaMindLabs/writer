import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoremDB } from '@/core/database/LoremDB';
import { sampleWriterNotebookAssets } from '@/shared/testing/fixtures/fixtures';
import { appLogger } from '@/core/logging/appLogger';
import type { NoteAttachment } from '@/core/database/schema';
import {
  forgetDeviceKeyRing,
  saveDeviceKeyRing,
} from '@/core/cloud/crypto/keyStore';
import { deriveKeyRing, generateRootSecret } from '@/core/cloud/crypto/keys';
import {
  TrustedDeviceStatus,
  asDeviceId,
  asOperationId,
  asPrincipalId,
} from 'writer-sync/core';
import {
  generateDeviceIdentity,
  publicJwkOf,
  toBase64,
  toBase64Url,
  type DeviceIdentityKeys,
} from 'writer-sync/crypto';
import {
  buildChunkManifest,
  createAttachmentTransfer,
  TRANSFER_CHUNK_BYTES,
  type CatchUpMessage,
} from 'writer-sync/operations';
import { prepareFramePayload } from '@/core/sync/materialisation/prepareFramePayload';
import {
  makePutFrame,
  signAuthoredFrames,
} from '@/core/sync/materialisation/writerOperationFactory';
import { createTrustedDeviceStore } from './createTrustedDeviceStore';
import { createAttachmentChunkStore, manifestForAttachment } from './attachmentChunkStore';

// The real transfer, watched: a test can then reach the ports this store hands it.
vi.mock('writer-sync/operations', async (importOriginal) => {
  const actual = await importOriginal<typeof import('writer-sync/operations')>();
  return { ...actual, createAttachmentTransfer: vi.fn(actual.createAttachmentTransfer) };
});

const DEVICE_REMOTE = asDeviceId('remote-device');

let db: LoremDB;
/** The device the fixtures speak for, as its pairing left it recorded here. */
let remote: DeviceIdentityKeys;

const bytesOf = (): Uint8Array =>
  Uint8Array.from(
    { length: TRANSFER_CHUNK_BYTES + 11 },
    (_unused, index) => index % 251,
  );

const attachment = (bytes: Uint8Array): NoteAttachment => {
  const content = bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
  return {
    accessScopeId: 's1',
    createdBy: asPrincipalId('remote'),
    updatedBy: asPrincipalId('remote'),
    mutationId: asOperationId('op-a1'),
    logicalUpdatedAt: { millis: 1000, counter: 0 },
    id: 'a1',
    noteId: 'n1',
    spaceId: 's1',
    name: 'figure.png',
    mime: 'image/png',
    size: bytes.length,
    blob: new Blob([content], { type: 'image/png' }),
    createdAt: 1000,
  };
};

const thinFrame = async () => {
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  const prepared = await prepareFramePayload({
    entityTable: 'noteAttachments',
    row: { ...attachment(bytesOf()) },
    ring,
  });
  const frame = await makePutFrame({
    ring,
    deviceId: DEVICE_REMOTE,
    entityTable: 'noteAttachments',
    row: prepared.row,
  });
  // The sweep this store triggers attributes a frame before applying it.
  const [signed] = await signAuthoredFrames(remote.privateKey, [frame]);
  return { frame: signed, chunks: prepared.chunks, ring, row: prepared.row };
};

/** The sealed attachment the chunks carry, joined back together. */
const ciphertextOf = (chunks: readonly { bytes: string }[]): Uint8Array => {
  const parts = chunks.map((chunk) =>
    Uint8Array.from(atob(chunk.bytes), (character) => character.charCodeAt(0)));
  const content = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    content.set(part, offset);
    offset += part.length;
  }
  return content;
};

beforeEach(async () => {
  db = new LoremDB('attachment-chunk-store');
  await db.open();
  remote = await generateDeviceIdentity();
  await createTrustedDeviceStore(db).trust({
    deviceId: DEVICE_REMOTE,
    publicIdentityJwk: await publicJwkOf(remote.publicKey),
    principalId: asPrincipalId('remote'),
    addedAt: 1_700_000_000_000,
    lastSessionAt: 1_700_000_000_000,
    displayName: 'Remote',
    status: TrustedDeviceStatus.Active,
    acknowledgedOperations: {},
  });
});

afterEach(async () => {
  await forgetDeviceKeyRing();
  await db.delete();
});

describe('createAttachmentChunkStore', () => {
  it('persists verified chunks so a new transfer requests only the gaps', async () => {
    const { frame, chunks, ring } = await thinFrame();
    await saveDeviceKeyRing({ accountId: null, ring });
    const content = ciphertextOf(chunks);
    const manifest = await buildChunkManifest({
      attachmentId: 'a1',
      content,
      chunkBytes: TRANSFER_CHUNK_BYTES,
    });
    await db.syncOperations.put(frame);
    const adapter = createAttachmentChunkStore(db);
    const firstSent: CatchUpMessage[] = [];
    const first = adapter.create({ send: (message) => { firstSent.push(message); } });

    await first.receive({
      v: 1,
      kind: 'attachment-offer',
      cursor: 0,
      manifests: [manifest],
    });
    await first.receive({
      v: 1,
      kind: 'attachment-chunk',
      chunk: {
        attachmentId: 'a1',
        index: 0,
        bytes: toBase64Url(content.subarray(0, TRANSFER_CHUNK_BYTES)),
      },
    });

    const resumedSent: CatchUpMessage[] = [];
    const resumed = adapter.create({ send: (message) => { resumedSent.push(message); } });
    await resumed.receive({
      v: 1,
      kind: 'attachment-offer',
      cursor: 0,
      manifests: [manifest],
    });

    expect(firstSent[0]).toMatchObject({
      kind: 'attachment-request',
      indices: [0, 1],
    });
    expect(resumedSent[0]).toMatchObject({
      kind: 'attachment-request',
      indices: [1],
    });
    expect(await db.syncAttachmentChunks.get(['a1', 0])).toMatchObject({ keyId: frame.keyId });
  });

  it('materialises the pending thin frame when the complete ciphertext arrives', async () => {
    const { frame, chunks, ring } = await thinFrame();
    await saveDeviceKeyRing({ accountId: null, ring });
    await db.syncOperations.put(frame);
    const adapter = createAttachmentChunkStore(db);
    const sent: CatchUpMessage[] = [];
    const transfer = adapter.create({ send: (message) => { sent.push(message); } });
    const manifest = await buildChunkManifest({
      attachmentId: 'a1',
      content: ciphertextOf(chunks),
      chunkBytes: TRANSFER_CHUNK_BYTES,
    });

    await transfer.receive({
      v: 1,
      kind: 'attachment-offer',
      cursor: 0,
      manifests: [manifest],
    });
    for (const chunk of chunks) {
      await transfer.receive({
        v: 1,
        kind: 'attachment-chunk',
        chunk: {
          attachmentId: chunk.attachmentId,
          index: chunk.index,
          bytes: toBase64Url(
            Uint8Array.from(atob(chunk.bytes), (character) =>
              character.charCodeAt(0),
            ),
          ),
        },
      });
    }

    expect(sent[0]).toMatchObject({
      kind: 'attachment-request',
      indices: [0, 1],
    });
    expect(await db.noteAttachments.get('a1')).toBeDefined();
    expect(await db.syncInbox.get(String(frame.operationId))).toBeDefined();
  });

  it.each(sampleWriterNotebookAssets)('binds and forwards a notebook $kind through its signed frame', async (asset) => {
    const ring = await deriveKeyRing(generateRootSecret(), 1);
    await saveDeviceKeyRing({ accountId: null, ring });
    const entityTable = 'writerNotebookAssets';
    const prepared = await prepareFramePayload({ entityTable, row: { ...asset }, ring });
    const frame = await makePutFrame({ ring, deviceId: DEVICE_REMOTE, entityTable, row: prepared.row });
    const [signed] = await signAuthoredFrames(remote.privateKey, [frame]);
    await db.syncOperations.put(signed);
    const store = createAttachmentChunkStore(db);
    const sent: CatchUpMessage[] = [];
    const transfer = store.create({ send: (message) => { sent.push(message); } });
    const content = ciphertextOf(prepared.chunks);
    const manifest = await buildChunkManifest({
      attachmentId: asset.id, content, chunkBytes: TRANSFER_CHUNK_BYTES,
    });
    await transfer.receive({ v: 1, kind: 'attachment-offer', cursor: 0, manifests: [manifest] });
    expect(sent[0]).toMatchObject({ kind: 'attachment-request', attachmentId: asset.id, indices: [0] });
    await transfer.receive({
      v: 1, kind: 'attachment-chunk',
      chunk: { attachmentId: asset.id, index: 0, bytes: toBase64Url(content) },
    });

    const received = await db.writerNotebookAssets.get(asset.id);
    expect(await received?.blob.arrayBuffer()).toEqual(await asset.blob.arrayBuffer());
    expect(await store.manifestsForScopes(['s1'])).toEqual([manifest]);
    expect(await store.manifestsForScopes(['s2'])).toEqual([]);
    const query = { db, attachmentId: asset.id, accessScopeId: 's1' };
    expect(await manifestForAttachment(query)).toEqual(manifest);
    expect(await manifestForAttachment({ ...query, accessScopeId: 's2' })).toBeNull();
  });

  it('withholds ambiguous chunk ids shared by a note and a notebook', async () => {
    const { frame, chunks, ring } = await thinFrame();
    await saveDeviceKeyRing({ accountId: null, ring });
    const asset = { ...sampleWriterNotebookAssets[0], id: frame.entityId };
    await db.writerNotebookAssets.put(asset);
    await db.noteAttachments.put(attachment(bytesOf()));
    await db.syncAttachmentChunks.bulkPut(chunks);
    const store = createAttachmentChunkStore(db);
    expect(await store.manifestsForScopes(['s1'])).toEqual([]);
    expect(await manifestForAttachment({ db, attachmentId: asset.id, accessScopeId: 's1' })).toBeNull();

    const entityTable = 'writerNotebookAssets';
    const prepared = await prepareFramePayload({ entityTable, row: asset, ring });
    const other = await makePutFrame({ ring, deviceId: DEVICE_REMOTE, entityTable, row: prepared.row });
    const [signed] = await signAuthoredFrames(remote.privateKey, [other]);
    await db.syncOperations.bulkPut([frame, signed]);
    const sent: CatchUpMessage[] = [];
    const transfer = store.create({ send: (message) => { sent.push(message); } });
    const manifest = await buildChunkManifest({
      attachmentId: asset.id, content: ciphertextOf(prepared.chunks), chunkBytes: TRANSFER_CHUNK_BYTES,
    });
    await transfer.receive({ v: 1, kind: 'attachment-offer', cursor: 0, manifests: [manifest] });
    expect(sent).toEqual([{ v: 1, kind: 'attachment-offer-next', cursor: 1 }]);
  });

  it('offers manifests only for complete attachment rows in permitted scopes', async () => {
    const { chunks } = await thinFrame();
    await db.syncAttachmentChunks.bulkPut(chunks);
    await db.noteAttachments.put(attachment(bytesOf()));
    const adapter = createAttachmentChunkStore(db);

    const manifests = await adapter.manifestsForScopes(['s1']);

    expect(manifests).toHaveLength(1);
    expect(manifests[0]).toMatchObject({
      attachmentId: 'a1',
      chunkBytes: TRANSFER_CHUNK_BYTES,
      chunkCount: 2,
    });
    expect(await adapter.manifestsForScopes(['other-scope'])).toEqual([]);
  });

  it('never serves a chunk that moved off the requesting link', async () => {
    const { chunks } = await thinFrame();
    await db.syncAttachmentChunks.bulkPut(chunks);
    createAttachmentChunkStore(db, { accessScopeId: 's1' }).create({ send: () => undefined });
    const ports = vi.mocked(createAttachmentTransfer).mock.lastCall?.[0];
    const request = { attachmentId: 'a1', index: 0 };
    expect(await ports?.readChunk(request)).toBeDefined();
    await db.syncAttachmentChunks.put({ ...chunks[0], accessScopeId: 's2' });
    expect(await ports?.readChunk(request)).toBeUndefined();
  });

  it('fetches a damaged chunk again even when its scope and index match', async () => {
    const { frame, chunks, ring } = await thinFrame();
    await saveDeviceKeyRing({ accountId: null, ring });
    await db.syncOperations.put(frame);
    await db.syncAttachmentChunks.bulkPut(chunks);
    await db.syncAttachmentChunks.put({ ...chunks[0], bytes: toBase64(new Uint8Array([0])) });
    const manifest = await buildChunkManifest({
      attachmentId: 'a1', content: ciphertextOf(chunks), chunkBytes: TRANSFER_CHUNK_BYTES,
    });
    const sent: CatchUpMessage[] = [];
    const transfer = createAttachmentChunkStore(db).create({ send: (message) => { sent.push(message); } });
    await transfer.receive({ v: 1, kind: 'attachment-offer', cursor: 0, manifests: [manifest] });
    expect(sent[0]).toMatchObject({ kind: 'attachment-request', indices: [0] });
  });

  it('keeps nothing from an offer that settles with every chunk already held', async () => {
    const { frame, chunks, ring, row } = await thinFrame();
    await saveDeviceKeyRing({ accountId: null, ring });
    await db.syncOperations.put(frame);
    await db.syncAttachmentChunks.bulkPut(chunks);
    const manifest = await buildChunkManifest({
      attachmentId: 'a1',
      content: ciphertextOf(chunks),
      chunkBytes: TRANSFER_CHUNK_BYTES,
    });
    const sent: CatchUpMessage[] = [];
    const transfer = createAttachmentChunkStore(db).create({
      send: (message) => { sent.push(message); },
    });
    const ports = vi.mocked(createAttachmentTransfer).mock.lastCall?.[0];

    // Offered again and again, as a long-lived link names what both devices hold.
    await transfer.receive({ v: 1, kind: 'attachment-offer', cursor: 0, manifests: [manifest] });
    await transfer.receive({ v: 1, kind: 'attachment-offer', cursor: 1, manifests: [manifest] });
    expect(sent).toEqual([
      { v: 1, kind: 'attachment-offer-next', cursor: 1 },
      { v: 1, kind: 'attachment-offer-next', cursor: 2 },
    ]);

    // A late chunk has no binding after the offer settles, even if a new frame arrives.
    const [moved] = await signAuthoredFrames(remote.privateKey, [await makePutFrame({
      ring, deviceId: DEVICE_REMOTE, entityTable: 'noteAttachments',
      row: { ...row, accessScopeId: 's2', mutationId: asOperationId('op-a2'),
        logicalUpdatedAt: { millis: 2000, counter: 0 } },
    })]);
    await db.syncOperations.put(moved);
    await expect(ports?.saveChunk?.({ attachmentId: 'a1', index: 0, bytes: new Uint8Array([1]) }))
      .rejects.toThrow(/accepted offer/);

    expect((await db.syncAttachmentChunks.get(['a1', 0]))?.accessScopeId).toBe('s1');
  });

  it('skips an attachment whose chunks cannot form a manifest, keeping the rest', async () => {
    // One partial or poisoned attachment must not block the whole catalogue —
    // it is skipped by name, and every other attachment is still offered.
    const warn = vi.spyOn(appLogger, 'warn').mockImplementation(() => undefined);
    const { chunks } = await thinFrame();
    await db.syncAttachmentChunks.bulkPut(chunks);
    await db.noteAttachments.put(attachment(bytesOf()));
    // A second attachment in the same scope with a hole where chunk 0 should be.
    await db.noteAttachments.put({
      ...attachment(bytesOf()),
      id: 'a-poisoned',
      noteId: 'n-poisoned',
    });
    await db.syncAttachmentChunks.put({
      attachmentId: 'a-poisoned',
      keyId: chunks[0].keyId,
      index: 1,
      accessScopeId: 's1',
      bytes: toBase64(new Uint8Array([1])),
    });
    const adapter = createAttachmentChunkStore(db);

    const manifests = await adapter.manifestsForScopes(['s1']);

    expect(manifests.map((manifest) => manifest.attachmentId)).toEqual(['a1']);
    expect(warn).toHaveBeenCalledWith(
      'attachment skipped from the offer catalogue',
      expect.objectContaining({ attachmentId: 'a-poisoned' }),
    );
    warn.mockRestore();
  });
});
