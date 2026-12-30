import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  asDeviceId,
  asOperationId,
  asPrincipalId,
  createSyncCoordinator,
  TrustedDeviceStatus,
  type SyncCoordinator,
} from 'writer-sync/core';
import { fromBase64, generateDeviceIdentity, toBase64, toBase64Url } from 'writer-sync/crypto';
import {
  decodeCatchUpMessage,
  encodeCatchUpMessage,
  hashPayload,
  startCatchUpSession,
  type CatchUpMessage,
  type EncryptedSyncFrame,
} from 'writer-sync/operations';
import {
  createWebRtcSyncProvider,
  createWebRtcTransport,
  type DataChannelLike,
  type PeerSession,
} from 'writer-sync/providers/webrtc';
import { LoremDB } from '@/core/database/LoremDB';
import type { NoteAttachment, WriterNotebookAsset } from '@/core/database/schema';
import { appLogger } from '@/core/logging/appLogger';
import { deriveKeyRing, generateRootSecret } from '@/core/cloud/crypto/keys';
import { sampleWriterNotebookAssets } from '@/shared/testing/fixtures/fixtures';
import { startLivePeerSync } from './startLivePeerSync';
import { prepareFramePayload } from '@/core/sync/materialisation/prepareFramePayload';
import { makePutFrame, signAuthoredFrames } from '@/core/sync/materialisation/writerOperationFactory';
import { createPeerSessionRegistry, peerSessions } from './peerSessionRegistry';
import { removeTrustedDevice } from './removeTrustedDevice';

/**
 * The other half of catch-up: work written *while* a peer is connected.
 *
 * Catch-up answers "what did I miss?" once, when a connection opens. Without
 * this, a device could pair, receive everything, and then watch its peer type
 * for an hour without seeing a word of it.
 */

const HERE = 'device-here';
const THERE = 'device-there';
const PROVIDER = 'writer-p2p';

let db: LoremDB;

const frameOf = (overrides: Partial<EncryptedSyncFrame> = {}): EncryptedSyncFrame => ({
  v: 1,
  operationId: asOperationId('op-1'),
  accessScopeId: 'space-1',
  entityTable: 'docs',
  entityId: 'doc-1',
  kind: 'put',
  deviceId: asDeviceId(HERE),
  logicalAt: { millis: 1_700_000_000_000, counter: 0 },
  keyId: 'key-1',
  epoch: 1,
  payloadHash: 'hash',
  payload: 'sealed',
  signature: 'signed',
  ...overrides,
});

/** A coordinator offering one realtime provider, and a record of what it sent. */
const fakeCoordinator = (
  transportCeiling?: number,
  paced?: (bytes: Uint8Array) => Promise<void>,
  autoDrain = true,
) => {
  const sent: { scope: string; message: CatchUpMessage }[] = [];
  const closed: string[] = [];
  const created: string[] = [];
  const listeners = new Map<string, (bytes: Uint8Array) => void>();
  /** Every bearer handed out, in order, each able to report itself gone. */
  const handles: { scope: string; die: () => void }[] = [];
  let refuseNext = false;
  const coordinator = {
    provider: (id: string) =>
      id === PROVIDER
        ? {
            realtime: {
              createTransport: ({ accessScopeId }: { accessScopeId: string }) => {
                if (refuseNext) {
                  refuseNext = false;
                  return Promise.reject(new Error('no peer session to open a channel on'));
                }
                created.push(accessScopeId);
                const closers = new Set<() => void>();
                handles.push({
                  scope: accessScopeId,
                  die: () => {
                    for (const closer of [...closers]) closer();
                  },
                });
                const deliver = async (bytes: Uint8Array) => {
                  const message = decodeCatchUpMessage(bytes);
                  if (paced) await paced(bytes);
                  else sent.push({ scope: accessScopeId, message });
                  if (autoDrain && message.kind === 'frames') {
                    listeners.get(accessScopeId)?.(encodeCatchUpMessage({ v: 1, kind: 'frames-next' }));
                  }
                };
                return Promise.resolve({
                  sharesStore: false,
                  sendWhenReady: paced ? deliver : undefined,
                  peerDeviceId: asDeviceId(THERE),
                  maxMessageBytes: transportCeiling,
                  send: (bytes: Uint8Array) => {
                    void deliver(bytes);
                  },
                  onMessage: (callback: (bytes: Uint8Array) => void) => {
                    listeners.set(accessScopeId, callback);
                    return () => {
                      listeners.delete(accessScopeId);
                    };
                  },
                  onClosed: (callback: () => void) => {
                    closers.add(callback);
                    return () => {
                      closers.delete(callback);
                    };
                  },
                  close: () => closed.push(accessScopeId),
                });
              },
            },
          }
        : undefined,
  } as unknown as SyncCoordinator;
  return {
    coordinator,
    sent,
    closed,
    created,
    handles,
    /** Refuse the next request for a bearer, as a dead peer session would. */
    refuseNext: () => {
      refuseNext = true;
    },
    receive: (scope: string, message: CatchUpMessage) => {
      listeners.get(scope)?.(encodeCatchUpMessage(message));
    },
  };
};

const start = (
  peer: ReturnType<typeof fakeCoordinator>,
  hasPeer: () => boolean = () => true,
) =>
  startLivePeerSync({
    db,
    coordinator: peer.coordinator,
    providerId: PROVIDER,
    deviceId: () => Promise.resolve(HERE),
    hasPeer,
  });

const attachment = (): NoteAttachment => ({
  accessScopeId: 'space-1',
  createdBy: asPrincipalId('me'),
  updatedBy: asPrincipalId('me'),
  mutationId: asOperationId('op-a1'),
  logicalUpdatedAt: { millis: 1_700_000_000_000, counter: 0 },
  id: 'attachment-1',
  noteId: 'note-1',
  spaceId: 'space-1',
  name: 'figure.png',
  mime: 'image/png',
  size: 3,
  blob: new Blob([new ArrayBuffer(3)], { type: 'image/png' }),
  createdAt: 1_700_000_000_000,
});

const peerWithInterruptedWrite = (kind: 'attachment-offer' | 'attachment-chunk') => {
  const failure = new Error(`Interrupted ${kind}`);
  const delivered: CatchUpMessage[] = [];
  let interrupted = false;
  const peer = fakeCoordinator(undefined, async (bytes) => {
    const message = decodeCatchUpMessage(bytes);
    if (message.kind === kind && !interrupted) {
      interrupted = true;
      throw failure;
    }
    delivered.push(message);
  });
  return { peer, delivered, failure };
};

const journalNotebookAsset = async (asset: WriterNotebookAsset) => {
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  const keys = await generateDeviceIdentity();
  const entityTable = 'writerNotebookAssets';
  const { row, chunks } = await prepareFramePayload({ entityTable, row: { ...asset }, ring });
  const put = await makePutFrame({ ring, entityTable, row, deviceId: asDeviceId(HERE) });
  const [frame] = await signAuthoredFrames(keys.privateKey, [put]);
  await db.writerNotebookAssets.put(asset);
  await db.syncAttachmentChunks.bulkPut(chunks);
  await db.syncOperations.put(frame);
  return { frame, chunks, manifest: row.blobRef };
};

const seedPeer = async (): Promise<void> => {
  await db.trustedDevices.put({
    deviceId: asDeviceId(THERE), principalId: asPrincipalId('me'), status: TrustedDeviceStatus.Active,
    publicIdentityJwk: { kty: 'EC' }, addedAt: 1, displayName: 'peer', acknowledgedOperations: {},
  });
};

beforeEach(async () => {
  db = new LoremDB('live-peer-sync');
  await db.open();
  await seedPeer();
});

afterEach(async () => {
  await db.delete();
});

const liveChannel = () => {
  const messages = new Set<(event: MessageEvent<unknown>) => void>();
  const closed = vi.fn();
  const channel: DataChannelLike = {
    label: 'space-1/live-' + HERE, readyState: 'open', bufferedAmount: 0, bufferedAmountLowThreshold: 0,
    send: () => undefined, close: closed,
    addEventListener: (type, listener) => { if (type === 'message') messages.add(listener); },
    removeEventListener: (type, listener) => { if (type === 'message') messages.delete(listener); },
  };
  const deliver = (data: ArrayBuffer) => {
    for (const listener of messages) listener(new MessageEvent('message', { data }));
  };
  return { channel, deliver, closed };
};

describe('startLivePeerSync', () => {
  it('keeps one live batch outstanding across commits and releases it on close', async () => {
    const peer = fakeCoordinator(900, undefined, false);
    const stop = start(peer);
    const put = (id: string) => frameOf({ operationId: asOperationId(id), payload: 'a'.repeat(510) });
    try {
      await db.syncOperations.bulkPut([put('first'), put('second')]);
      await vi.waitFor(() => expect(peer.sent).toHaveLength(1));
      await db.syncOperations.put(put('third'));
      await db.syncOperations.put({ ...put('other'), accessScopeId: 'space-2' });
      await vi.waitFor(() => expect(peer.sent.some(({ scope }) => scope === 'space-2')).toBe(true));
      const onFirstLink = () => peer.sent.filter(({ scope }) => scope === 'space-1');
      expect(onFirstLink()).toHaveLength(1);
      peer.receive('space-1', { v: 1, kind: 'frames-next' });
      await vi.waitFor(() => expect(onFirstLink()).toHaveLength(2));
      expect(onFirstLink()[1].message).toMatchObject({ frames: [{ operationId: 'second' }] });
      peer.handles[0].die();
      await db.syncOperations.put(put('fresh'));
      await vi.waitFor(() => expect(onFirstLink()).toHaveLength(3));
      expect(onFirstLink()[2].message).toMatchObject({ frames: [{ operationId: 'fresh' }] });
    } finally {
      stop();
    }
  });

  it('journals a live import larger than the receive queue over WebRTC', async () => {
    const sender = liveChannel();
    const receiver = liveChannel();
    sender.channel.send = receiver.deliver;
    receiver.channel.send = sender.deliver;
    const provider = createWebRtcSyncProvider({
      id: PROVIDER,
      openChannel: { open: async () => sender.channel, peerFor: () => asDeviceId(THERE) },
    });
    const journalled: string[] = [];
    const onError = vi.fn();
    const session = startCatchUpSession({
      transport: createWebRtcTransport(receiver.channel), receiveOnly: true, onError,
      ports: {
        journal: {
          append: async (frame) => { journalled.push(frame.operationId); },
          byId: async () => undefined, forScope: async () => [],
        },
        seenOperations: async () => [], accessibleScopeIds: async () => ['space-1'],
        verifySignature: async () => true, recordPeerAcknowledgement: async () => undefined,
      },
    });
    const stop = startLivePeerSync({
      db, coordinator: createSyncCoordinator({ providers: [provider] }),
      providerId: PROVIDER, deviceId: async () => HERE, hasPeer: () => true,
    });
    const payload = 'a'.repeat(200 * 1024);
    const payloadHash = await hashPayload(payload);
    const frames = Array.from({ length: 60 }, (_, i) => frameOf({
      operationId: asOperationId('large-' + String(i)), payload, payloadHash,
    }));
    try {
      await db.syncOperations.bulkPut(frames);
      await vi.waitFor(() => {
        expect(journalled.length === frames.length || onError.mock.calls.length > 0).toBe(true);
      }, { timeout: 5000 });
      expect(onError).not.toHaveBeenCalled();
      expect(receiver.closed).not.toHaveBeenCalled();
      expect(sender.closed).not.toHaveBeenCalled();
      expect(journalled).toEqual(frames.map((frame) => frame.operationId));
    } finally {
      stop();
      session.stop();
    }
  });

  it.each(['open', 'reopened'])('drops an idle link only on committed removal (%s database)', async (state) => {
    const stop = start(fakeCoordinator());
    if (state === 'reopened') {
      await db.delete();
      await db.open();
      await seedPeer();
    }
    const sibling = new LoremDB(db.name);
    await sibling.open();
    const close = vi.fn();
    const session: PeerSession = {
      channel: () => null, openChannel: vi.fn(), onChannel: () => () => undefined,
      onAnyChannel: () => () => undefined, onLinkStateChange: () => () => undefined,
      createOffer: vi.fn(), acceptOffer: vi.fn(), acceptAnswer: vi.fn(),
      linkState: () => 'connected', close,
    };
    const deviceId = asDeviceId(THERE);
    peerSessions.add({ deviceId, session });
    try {
      await expect(sibling.transaction('rw', sibling.trustedDevices, async () => {
        await sibling.trustedDevices.update(THERE, { status: TrustedDeviceStatus.Revoked });
        throw new Error('removal failed');
      })).rejects.toThrow('removal failed');
      expect(await db.trustedDevices.get(THERE)).toMatchObject({ status: TrustedDeviceStatus.Active });
      expect(close).not.toHaveBeenCalled();
      await removeTrustedDevice({ db: sibling, deviceId, sessions: createPeerSessionRegistry() });
      await vi.waitFor(() => expect(close).toHaveBeenCalledOnce());
      expect(peerSessions.peers()).toHaveLength(0);
    } finally {
      stop();
      peerSessions.remove(session);
      sibling.close();
    }
  });

  it('stops serving edits and attachment chunks when another tab removes the peer', async () => {
    const sibling = new LoremDB(db.name);
    await sibling.open();
    const peer = fakeCoordinator();
    const stop = start(peer);
    const stopSibling = startLivePeerSync({
      db: sibling, coordinator: fakeCoordinator().coordinator, providerId: PROVIDER,
      deviceId: async () => HERE, hasPeer: () => false,
    });
    try {
      await db.noteAttachments.put(attachment());
      await db.syncAttachmentChunks.put({
        keyId: 'key-1', attachmentId: 'attachment-1', index: 0, accessScopeId: 'space-1',
        bytes: toBase64(new Uint8Array([1, 2, 3])),
      });
      await db.syncOperations.put(frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }));
      await vi.waitFor(() => expect(peer.sent).toHaveLength(2));
      await removeTrustedDevice({
        db: sibling, deviceId: asDeviceId(THERE), sessions: createPeerSessionRegistry(),
      });
      peer.receive('space-1', {
        v: 1, kind: 'attachment-request', attachmentId: 'attachment-1', indices: [0],
      });
      await sibling.syncOperations.put(frameOf({ operationId: asOperationId('after-removal') }));
      await vi.waitFor(() => expect(peer.closed).toContain('space-1'));
      expect(peer.sent.map(({ message }) => message.kind)).toEqual(['frames', 'attachment-offer']);
    } finally {
      stopSibling();
      stop();
      sibling.close();
    }
  });

  it('refuses a stale transport after removal and lets a new pairing resume', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    try {
      await removeTrustedDevice({ db, deviceId: asDeviceId(THERE) });
      // Simulate an in-flight channel open returning the old peer after removal.
      await db.syncOperations.put(frameOf());
      await vi.waitFor(() => expect(peer.closed).toEqual(['space-1']));
      expect(peer.sent).toEqual([]);

      await seedPeer();
      await db.syncOperations.put(frameOf({ operationId: asOperationId('after-pairing') }));
      await vi.waitFor(() => expect(peer.sent).toHaveLength(1));
      expect(peer.sent[0].message).toMatchObject({ frames: [{ operationId: 'after-pairing' }] });
      expect(peer.created).toEqual(['space-1', 'space-1']);
    } finally {
      stop();
    }
  });

  it('waits for capacity once per batch instead of overflowing a stalled link on bulk commits', async () => {
    let resume = (): void => undefined;
    const capacity = new Promise<void>((resolve) => { resume = resolve; });
    const sent: string[] = [];
    const paced = vi.fn(async (bytes: Uint8Array) => {
      await capacity;
      const message = decodeCatchUpMessage(bytes);
      if (message.kind === 'frames') sent.push(...message.frames.map((frame) => String(frame.operationId)));
    });
    const peer = fakeCoordinator(undefined, paced);
    const stop = start(peer);
    const frames = Array.from({ length: 80 }, (_, i) =>
      frameOf({ operationId: asOperationId('bulk-' + String(i)) }));
    try {
      await db.syncOperations.bulkPut(frames);
      await vi.waitFor(() => { expect(peer.created).toHaveLength(1); });
      expect(peer.sent).toEqual([]);
      expect(paced).toHaveBeenCalledOnce();
      resume();
      await vi.waitFor(() => { expect(sent).toEqual(frames.map((frame) => frame.operationId)); });
      expect(paced).toHaveBeenCalledTimes(2);
      expect(peer.closed).toEqual([]);
    } finally {
      resume();
      stop();
    }
  });

  it('asks for no link at all while nothing is paired', async () => {
    // Asking parks the continuation on a peer that may never arrive, and it
    // holds the frame's ciphertext while it waits — one per save, for as long
    // as the page lives. A device that is cloud-only or simply alone writes
    // all day and never has a peer to give them to.
    const peer = fakeCoordinator();
    const stop = start(peer, () => false);

    await db.syncOperations.put(frameOf());
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-2') }));
    await expect(db.syncOperations.count()).resolves.toBe(2);

    // The frames are journalled; catch-up carries them to whoever connects.
    expect(peer.created).toEqual([]);
    expect(peer.sent).toEqual([]);
    stop();
  });

  it('sends a frame this device journals to the connected peer', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf());

    await vi.waitFor(() => {
      expect(peer.sent).toEqual([
        {
          scope: 'space-1',
          message: { v: 1, kind: 'frames', frames: [frameOf()], final: true },
        },
      ]);
    });
    stop();
  });

  it('forwards a sibling tab’s committed edits through the tab that owns the connection', async () => {
    const sibling = new LoremDB(db.name);
    await sibling.open();
    const connected = fakeCoordinator();
    const editor = fakeCoordinator();
    const stop = start(connected);
    const stopEditor = startLivePeerSync({
      db: sibling, coordinator: editor.coordinator, providerId: PROVIDER,
      deviceId: async () => HERE, hasPeer: () => false,
    });
    try {
      await sibling.syncOperations.put(frameOf({
        operationId: asOperationId('foreign'), deviceId: asDeviceId(THERE),
      }));
      await expect(sibling.transaction('rw', sibling.syncOperations, async () => {
        await sibling.syncOperations.put(frameOf({ operationId: asOperationId('aborted') }));
        throw new Error('cancelled');
      })).rejects.toThrow('cancelled');
      await sibling.syncOperations.put(frameOf());
      await vi.waitFor(() => {
        expect(connected.sent.map(({ message }) => message)).toEqual([
          { v: 1, kind: 'frames', frames: [frameOf()], final: true },
        ]);
      });
      expect(editor.created).toEqual([]);
    } finally {
      stopEditor();
      stop();
      sibling.close();
    }
  });

  it('credits a live receipt to the channel peer and only for that scope and origin', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    const frame = frameOf();
    await db.syncOperations.put(frame);
    await vi.waitFor(() => expect(peer.sent).toHaveLength(1));
    const mark = { accessScopeId: frame.accessScopeId, originDeviceId: frame.deviceId,
      operationId: frame.operationId };
    peer.receive('space-1', { v: 1, kind: 'ack', acknowledgements: [
      { ...mark, accessScopeId: 'space-2' },
      { ...mark, originDeviceId: asDeviceId('someone-else') },
      mark,
    ] });
    await vi.waitFor(async () => {
      expect((await db.trustedDevices.get(THERE))?.acknowledgedOperations)
        .toEqual({ 'space-1': { [HERE]: frame.operationId } });
    });
    stop();
  });

  it('sends nothing for a frame whose transaction rolled back', async () => {
    // The hook fires while the transaction is still open, so a frame that never
    // commits locally used to reach the peer anyway — it would journal and
    // materialise an operation this device does not have, and the two would
    // disagree with nothing to reconcile them.
    const peer = fakeCoordinator();
    const stop = start(peer);

    await expect(
      db.transaction('rw', db.syncOperations, async () => {
        await db.syncOperations.put(frameOf());
        throw new Error('rolled back');
      }),
    ).rejects.toThrow('rolled back');

    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(peer.sent).toEqual([]);
    // Not even a bearer: opening one asks the peer session for a channel, which
    // is already a side effect of a write that did not happen.
    expect(peer.created).toEqual([]);
    expect(await db.syncOperations.get('op-1')).toBeUndefined();
    stop();
  });

  it('offers no attachment chunks for a transaction that rolled back', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.noteAttachments.put(attachment());

    await expect(
      db.transaction('rw', db.syncOperations, async () => {
        await db.syncOperations.put(
          frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
        );
        throw new Error('rolled back');
      }),
    ).rejects.toThrow('rolled back');

    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(peer.sent).toEqual([]);
    stop();
  });

  it('skips a frame the transport cannot carry rather than throwing at it', async () => {
    const peer = fakeCoordinator(1_000);
    const stop = start(peer);

    await db.syncOperations.put(frameOf({ payload: 'p'.repeat(4_000) }));
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-fits') }));

    // The oversized frame stays in the journal; only the one that fits crosses.
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
      expect(peer.sent[0]?.message).toMatchObject({
        kind: 'frames',
        frames: [{ operationId: 'op-fits' }],
      });
    });
    stop();
  });

  it('keeps sending edits on the same link after a notebook offer fails', async () => {
    const { peer, delivered, failure } = peerWithInterruptedWrite('attachment-offer');
    const warn = vi.spyOn(appLogger, 'warn').mockImplementation(() => undefined);
    const stop = start(peer);
    try {
      const { frame } = await journalNotebookAsset(sampleWriterNotebookAssets[0]);
      await vi.waitFor(() => {
        expect(warn).toHaveBeenCalledWith('sending a live attachment message failed', failure);
      });
      const edit = frameOf({ accessScopeId: frame.accessScopeId, operationId: asOperationId('next') });
      await db.syncOperations.put(edit);
      await vi.waitFor(() => expect(delivered).toEqual([
        { v: 1, kind: 'frames', frames: [frame], final: true },
        { v: 1, kind: 'frames', frames: [edit], final: true },
      ]));
      expect(peer.created).toEqual([frame.accessScopeId]);
      expect(await db.syncOperations.get(frame.operationId)).toEqual(frame);
    } finally {
      stop();
      warn.mockRestore();
    }
  });

  it.each(sampleWriterNotebookAssets)('serves the same notebook $kind bytes on a live retry', async (asset) => {
    const { peer, delivered, failure } = peerWithInterruptedWrite('attachment-chunk');
    const warn = vi.spyOn(appLogger, 'warn').mockImplementation(() => undefined);
    const stop = start(peer);
    try {
      const { frame, manifest, chunks } = await journalNotebookAsset(asset);
      await vi.waitFor(() => expect(delivered).toEqual([
        { v: 1, kind: 'frames', frames: [frame], final: true },
        { v: 1, kind: 'attachment-offer', cursor: 0, manifests: [manifest] },
      ]));
      const request: CatchUpMessage = {
        v: 1, kind: 'attachment-request', attachmentId: asset.id, indices: [0],
      };
      peer.receive(asset.accessScopeId, request);
      await vi.waitFor(() => {
        expect(warn).toHaveBeenCalledWith('receiving a live peer message failed', failure);
      });
      expect(delivered).toHaveLength(2);
      peer.receive(asset.accessScopeId, request);
      await vi.waitFor(() => expect(delivered[2]).toEqual({
        v: 1, kind: 'attachment-chunk',
        chunk: { attachmentId: asset.id, index: 0, bytes: toBase64Url(fromBase64(chunks[0].bytes)) },
      }));
      expect(peer.created).toEqual([asset.accessScopeId]);
    } finally {
      stop();
      warn.mockRestore();
    }
  });

  it('offers and serves the chunks for a locally authored attachment frame', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.put(
      frameOf({
        entityTable: 'noteAttachments',
        entityId: 'attachment-1',
      }),
    );

    await vi.waitFor(() => {
      expect(peer.sent.map(({ message }) => message.kind)).toEqual([
        'frames',
        'attachment-offer',
      ]);
    });
    peer.receive('space-1', {
      v: 1,
      kind: 'attachment-request',
      attachmentId: 'attachment-1',
      indices: [0],
    });
    await vi.waitFor(() => {
      expect(peer.sent.at(-1)?.message).toMatchObject({
        kind: 'attachment-chunk',
        chunk: { attachmentId: 'attachment-1', index: 0 },
      });
    });
    stop();
  });

  it('offers a moved attachment on the destination link, never with its source withdrawal', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    // Moved: the row and its resealed chunks now belong to the destination.
    await db.noteAttachments.put({ ...attachment(), accessScopeId: 'space-2' });
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-2',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.bulkPut([
      frameOf({
        operationId: asOperationId('op-withdrawal'),
        kind: 'delete',
        entityTable: 'noteAttachments',
        entityId: 'attachment-1',
      }),
      frameOf({
        operationId: asOperationId('op-moved'),
        accessScopeId: 'space-2',
        entityTable: 'noteAttachments',
        entityId: 'attachment-1',
      }),
    ]);

    const kindsOn = (scope: string) =>
      peer.sent.filter((sent) => sent.scope === scope).map(({ message }) => message.kind);
    await vi.waitFor(() => {
      expect(kindsOn('space-2')).toEqual(['frames', 'attachment-offer']);
      expect(kindsOn('space-1')).toEqual(['frames']);
    });
    stop();
  });

  it('does not serve chunks a scope move replaced after they were offered', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.put(
      frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
    );
    await vi.waitFor(() => {
      expect(peer.sent.map(({ message }) => message.kind)).toEqual(['frames', 'attachment-offer']);
    });
    // The move commits before the peer asks: the ciphertext is resealed for the
    // destination, and the source link must not carry it.
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-2',
      bytes: toBase64(new Uint8Array([9, 8, 7])),
    });

    peer.receive('space-1', {
      v: 1,
      kind: 'attachment-request',
      attachmentId: 'attachment-1',
      indices: [0],
    });

    await vi.waitFor(() => {
      expect(peer.sent.at(-1)?.message).toEqual({
        v: 1, kind: 'attachment-unavailable', attachmentId: 'attachment-1', indices: [0],
      });
    });
    expect(peer.sent.some(({ message }) => message.kind === 'attachment-chunk')).toBe(false);
    stop();
  });

  it('offers no chunks sealed for another scope than the link carries', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-2',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.put(
      frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
    );
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-after') }));

    // The later frame crossing shows the attachment's turn has passed.
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(2);
    });
    expect(peer.sent.map(({ message }) => message.kind)).toEqual(['frames', 'frames']);
    stop();
  });

  it('offers an attachment even when another attachment in the scope cannot build a manifest', async () => {
    // One partial or poisoned attachment must not block every offer in the
    // scope: only the attachment being offered is manifested.
    const peer = fakeCoordinator();
    const stop = start(peer);
    // A partial attachment already in the scope — chunk 1 with no chunk 0
    // breaks the contiguity invariant when a manifest is built over it.
    await db.noteAttachments.put({ ...attachment(), id: 'attachment-poisoned' });
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-poisoned',
      index: 1,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([9])),
    });
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.put(
      frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
    );

    await vi.waitFor(() => {
      expect(peer.sent.map(({ message }) => message.kind)).toEqual([
        'frames',
        'attachment-offer',
      ]);
    });
    expect(peer.sent.at(-1)?.message).toMatchObject({
      kind: 'attachment-offer',
      manifests: [{ attachmentId: 'attachment-1' }],
    });
    stop();
  });

  it('names a per-attachment manifest failure instead of folding it into a send failure', async () => {
    const warn = vi.spyOn(appLogger, 'warn').mockImplementation(() => undefined);
    const peer = fakeCoordinator();
    const stop = start(peer);
    // The offered attachment itself is partial: no manifest can be built.
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 1,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([9])),
    });
    await db.syncOperations.put(
      frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
    );

    await vi.waitFor(() => {
      expect(warn).toHaveBeenCalledWith(
        'attachment cannot be offered to the peer',
        expect.objectContaining({ attachmentId: 'attachment-1' }),
      );
    });
    // The frame itself crossed; only the offer was withheld, by name.
    expect(peer.sent.map(({ message }) => message.kind)).toEqual(['frames']);
    warn.mockRestore();
    stop();
  });

  it('continues the offer cursor for a second attachment on the same link', async () => {
    // Each direction's offer cursor is session state on the receiving side and
    // never resets. A second image added over the same link must be offered at
    // the continued cursor, not at zero — which the peer refuses as a replay.
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.noteAttachments.put(attachment());
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-1',
      index: 0,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([1, 2, 3])),
    });
    await db.syncOperations.put(
      frameOf({ entityTable: 'noteAttachments', entityId: 'attachment-1' }),
    );
    await vi.waitFor(() => {
      expect(peer.sent.map(({ message }) => message.kind)).toEqual([
        'frames',
        'attachment-offer',
      ]);
    });
    // The peer settles the first page and asks for the next.
    peer.receive('space-1', { v: 1, kind: 'attachment-offer-next', cursor: 1 });

    await db.noteAttachments.put({ ...attachment(), id: 'attachment-2', noteId: 'note-2' });
    await db.syncAttachmentChunks.put({
      keyId: 'key-1',
      attachmentId: 'attachment-2',
      index: 0,
      accessScopeId: 'space-1',
      bytes: toBase64(new Uint8Array([4, 5, 6])),
    });
    await db.syncOperations.put(
      frameOf({
        operationId: asOperationId('op-a2'),
        entityTable: 'noteAttachments',
        entityId: 'attachment-2',
      }),
    );

    await vi.waitFor(() => {
      expect(peer.sent.at(-1)?.message).toMatchObject({
        kind: 'attachment-offer',
        cursor: 1,
        manifests: [{ attachmentId: 'attachment-2' }],
      });
    });
    stop();
  });

  it('never echoes a frame that came from the peer', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf({ deviceId: asDeviceId(THERE) }));

    // The device it came from already holds it; sending it back would spend the
    // connection restating what both ends have.
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(peer.sent).toEqual([]);
    stop();
  });

  it('opens one transport per scope, not one per frame', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf());
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-2') }));
    await db.syncOperations.put(
      frameOf({ operationId: asOperationId('op-3'), accessScopeId: 'space-2' }),
    );

    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(3);
    });
    // A channel per frame would open one per keystroke.
    expect(peer.created.sort()).toEqual(['space-1', 'space-2']);
    stop();
  });

  it('stops sending, and releases its transports, when it is stopped', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);
    await db.syncOperations.put(frameOf());
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
    });

    stop();
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-later') }));

    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(peer.sent).toHaveLength(1);
    expect(peer.closed).toEqual(['space-1']);
  });

  it('opens a fresh bearer once the one it was keeping has gone', async () => {
    // A transport is made once per scope and kept, so a connection that drops
    // used to leave every later frame written into a channel that was gone —
    // the device reported itself synced and threw on each keystroke.
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf());
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
    });

    peer.handles[0].die();
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-2') }));

    await vi.waitFor(() => {
      expect(peer.created).toEqual(['space-1', 'space-1']);
      expect(peer.sent).toHaveLength(2);
    });
    stop();
  });

  it('lets go of the bearer it drops', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf());
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
    });

    peer.handles[0].die();

    await vi.waitFor(() => {
      expect(peer.closed).toEqual(['space-1']);
    });
    stop();
  });

  it('asks again after a bearer it could not open at all', async () => {
    // A refusal used to be kept as readily as a bearer: the rejected promise
    // stayed in the cache and every later frame was answered with it.
    const peer = fakeCoordinator();
    const stop = start(peer);
    peer.refuseNext();

    await db.syncOperations.put(frameOf());
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(peer.sent).toHaveLength(0);

    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-2') }));

    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
    });
    stop();
  });

  it('keeps the bearer it has when an older one reports itself gone late', async () => {
    const peer = fakeCoordinator();
    const stop = start(peer);

    await db.syncOperations.put(frameOf());
    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(1);
    });
    peer.handles[0].die();
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-2') }));
    await vi.waitFor(() => {
      expect(peer.created).toHaveLength(2);
    });

    // The one that already went reports it again; the live one must survive.
    peer.handles[0].die();
    await db.syncOperations.put(frameOf({ operationId: asOperationId('op-3') }));

    await vi.waitFor(() => {
      expect(peer.sent).toHaveLength(3);
    });
    expect(peer.created).toHaveLength(2);
    stop();
  });

  it('does nothing at all when no peer provider is configured', async () => {
    const stop = startLivePeerSync({
      db,
      coordinator: { provider: () => undefined } as unknown as SyncCoordinator,
      providerId: PROVIDER,
      deviceId: () => Promise.resolve(HERE),
    });

    await db.syncOperations.put(frameOf());

    stop();
  });
});
