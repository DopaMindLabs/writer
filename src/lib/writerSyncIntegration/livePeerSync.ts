import type { AccessScopeId, SyncCoordinator } from 'writer-sync/core';
import Dexie from 'dexie';
import {
  CATCH_UP_PROTOCOL_VERSION,
  decodeCatchUpMessage,
  encodeCatchUpMessage,
  MAX_FRAMES_PER_MESSAGE,
  packFrames,
  type AttachmentTransfer,
  type CatchUpMessage,
  type EncryptedSyncFrame,
} from 'writer-sync/operations';
import type { SyncTransport } from 'writer-sync/core';
import type { LoremDB } from '@/db/LoremDB';
import { appLogger } from '@/lib/appLogger';
import {
  createAttachmentChunkStore,
  manifestForAttachment,
} from './attachmentChunkStore';
import { recordPeerAcknowledgement } from './materialisation/acknowledgeDeletions';
import { createTrustedDeviceStore } from './trustedDeviceStore';
import { peerSessions } from './peerSessionRegistry';

/**
 * Sending this device's new work to the devices it is paired with, as it is
 * written.
 *
 * Catch-up answers "what did I miss?" once, when a connection opens. This is the
 * other half: a frame journalled while a peer is connected reaches it now,
 * rather than waiting for the next time someone opens the pairing screen.
 *
 * It sends the same `frames` message catch-up already speaks, so the receiving
 * device verifies, journals and materialises it by exactly the path it uses for
 * everything else — no second way for an operation to arrive, and so no second
 * place for the decision to apply it to go wrong.
 *
 * **Only what this device wrote.** A frame that arrived from a peer is not
 * re-sent: the peer it came from has it, and echoing it back would spend the
 * connection restating what both ends already hold.
 */

const afterCurrentTransaction = (): Promise<void> => {
  const transaction = Dexie.currentTransaction;
  if (!transaction.active) return Promise.resolve();
  return new Promise((resolve, reject) => {
    transaction.on('complete', resolve);
    transaction.on('abort', () => {
      reject(transaction.idbtrans.error ?? new Error('live frame transaction aborted'));
    });
  });
};

export interface LivePeerSyncOptions {
  db: LoremDB;
  coordinator: SyncCoordinator;
  /** Which provider carries live peer transport. */
  providerId: string;
  /** This device's id, so its own work can be told from a peer's. */
  deviceId: () => Promise<string>;
  /**
   * Whether any peer is connected right now. Injected so a test needs no
   * registry, and asked before a frame is handed to the link layer: asking for
   * a transport when nothing is paired waits for a peer that may never arrive.
   */
  hasPeer?: () => boolean;
}

/**
 * Transports are made once per scope and kept: creating one asks the peer
 * session for a channel, and a channel per frame would open one per keystroke.
 */
interface LiveLink {
  transport: SyncTransport;
  write: (bytes: Uint8Array) => Promise<void>;
  offerAttachment: (attachmentId: string) => Promise<void>;
  close: () => void;
}

const linkCache = (
  create: (accessScopeId: AccessScopeId) => Promise<LiveLink>,
) => {
  const open = new Map<string, Promise<LiveLink>>();

  /**
   * Stop serving this link, if it is still the one being served.
   *
   * The guard matters because a bearer reports itself gone whenever it likes,
   * including after the scope has already moved on to a fresh link — which must
   * survive its predecessor's news.
   */
  const forget = (accessScopeId: string, entry: Promise<LiveLink>): void => {
    if (open.get(accessScopeId) === entry) open.delete(accessScopeId);
  };

  return {
    for: (accessScopeId: AccessScopeId): Promise<LiveLink> => {
      const existing = open.get(accessScopeId);
      if (existing !== undefined) return existing;
      const created = create(accessScopeId);
      open.set(accessScopeId, created);
      // A bearer that goes away, and a link that never opened at all, must not be
      // handed out again: the next frame opens a fresh one instead of writing
      // into a channel that is gone, or being answered with an old refusal.
      void created.then(
        (link) => {
          link.transport.onClosed?.(() => {
            forget(accessScopeId, created);
            link.close();
          });
        },
        () => {
          forget(accessScopeId, created);
        },
      );
      return created;
    },
    closeAll: () => {
      for (const pending of open.values()) {
        void pending.then((link) => {
          link.close();
        }).catch(() => undefined);
      }
      open.clear();
    },
  };
};

const receiveLiveMessage = async (options: {
  db: LoremDB;
  accessScopeId: AccessScopeId;
  transport: SyncTransport;
  attachments: AttachmentTransfer;
  bytes: Uint8Array;
}): Promise<void> => {
  const { db, accessScopeId, transport, attachments, bytes } = options;
  const message = decodeCatchUpMessage(bytes);
  if (message.kind !== 'ack') {
    await attachments.receive(message);
    return;
  }
  const deviceId = transport.peerDeviceId;
  if (!deviceId) return;
  const registry = createTrustedDeviceStore(db);
  for (const mark of message.acknowledgements) {
    if (mark.accessScopeId !== accessScopeId) continue;
    const frame = await db.syncOperations.get(String(mark.operationId));
    if (frame?.accessScopeId !== accessScopeId || frame.deviceId !== mark.originDeviceId) continue;
    await recordPeerAcknowledgement({ db, registry, acknowledgement: { ...mark, deviceId } });
  }
};

/**
 * Share one queue across live frames, attachment offers and chunks. Concurrent
 * waiters could otherwise all wake up on the same low-buffer notification.
 */
const orderedWriter = (transport: SyncTransport) => {
  let tail = Promise.resolve();
  return (bytes: Uint8Array): Promise<void> => {
    const written = tail.then(async () => {
      if (transport.sendWhenReady) await transport.sendWhenReady(bytes);
      else transport.send(bytes);
    });
    tail = written.catch(() => undefined);
    return written;
  };
};

const openLiveLink = async (options: {
  db: LoremDB;
  accessScopeId: AccessScopeId;
  createTransport: () => Promise<SyncTransport>;
}): Promise<LiveLink> => {
  const { db, accessScopeId } = options;
  const transport = await options.createTransport();
  const store = createAttachmentChunkStore(db, { accessScopeId });
  const write = orderedWriter(transport);
  const sendWhenReady = (message: CatchUpMessage) => write(encodeCatchUpMessage(message));
  const attachments = store.create({
    send: (message) => {
      void sendWhenReady(message).catch((error: unknown) => {
        appLogger.warn('sending a live attachment message failed', error);
      });
    },
    sendWhenReady,
  });
  const off = transport.onMessage((bytes) => {
    void receiveLiveMessage({ db, accessScopeId, transport, attachments, bytes })
      .catch((error: unknown) => {
        appLogger.warn('receiving a live peer message failed', error);
      });
  });
  return {
    transport,
    write,
    offerAttachment: async (attachmentId) => {
      // Only this attachment's manifest. Manifesting the whole scope would let
      // one partial or poisoned attachment block every offer in it — and its
      // failure would surface as a frame-send failure, named after the wrong
      // thing. A manifest that cannot be built is reported per attachment; the
      // frame that prompted the offer has already crossed.
      try {
        const manifest = await manifestForAttachment({ db, attachmentId, accessScopeId });
        if (manifest !== null) attachments.offer([manifest]);
      } catch (error) {
        appLogger.warn('attachment cannot be offered to the peer', {
          attachmentId,
          error,
        });
      }
    },
    close: () => {
      off();
      transport.close();
    },
  };
};

/** Only the operation ID crosses tabs. The tab with a peer reads the committed
 * frame itself, checks authorship and never rebroadcasts another tab's hint. */
const observeLocalFrames = (
  options: LivePeerSyncOptions,
  hasPeer: () => boolean,
  send: (scope: AccessScopeId, frames: EncryptedSyncFrame[]) => Promise<void>,
): (() => void) => {
  const { db } = options;
  let active = true;
  const channel = typeof BroadcastChannel === 'undefined'
    ? null
    : new BroadcastChannel(`lipsum-journal-${db.name}`);
  const reportFailure = (error: unknown): void => {
    appLogger.warn('sending a frame to a peer failed', error);
  };

  const forward = async (rows: readonly (EncryptedSyncFrame | undefined)[], local: boolean): Promise<void> => {
    const here = await options.deviceId();
    if (!active) return;
    const groups = new Map<AccessScopeId, EncryptedSyncFrame[]>();
    for (const frame of rows) {
      if (!frame || String(frame.deviceId) !== here) continue;
      const group = groups.get(frame.accessScopeId) ?? [];
      group.push(frame);
      groups.set(frame.accessScopeId, group);
    }
    for (const [scope, frames] of groups) {
      if (local) channel?.postMessage(frames.map((frame) => String(frame.operationId)));
      if (hasPeer()) void send(scope, frames).catch(reportFailure);
    }
  };

  if (channel) {
    channel.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (!hasPeer() || !Array.isArray(data) || !data.every((id) => typeof id === 'string')) return;
      void db.syncOperations.bulkGet(data).then((rows) => forward(rows, false)).catch(reportFailure);
    };
  }

  // Dexie runs independent completion handlers in reverse order. Collect
  // creating hooks in write order and forward once per committed transaction.
  const commits = new WeakMap<object, EncryptedSyncFrame[]>();
  const onCreated = (_key: unknown, frame: EncryptedSyncFrame): void => {
    const transaction = Dexie.currentTransaction;
    const batch = commits.get(transaction);
    if (batch) {
      batch.push(frame);
      return;
    }
    const frames = [frame];
    commits.set(transaction, frames);
    void afterCurrentTransaction()
      .then(() => forward(frames, true), () => undefined)
      .catch(reportFailure);
  };
  db.syncOperations.hook('creating', onCreated);
  return () => {
    active = false;
    channel?.close();
    db.syncOperations.hook('creating').unsubscribe(onCreated);
  };
};

export const startLivePeerSync = (options: LivePeerSyncOptions): (() => void) => {
  const { db, coordinator, providerId } = options;
  const realtime = coordinator.provider(providerId)?.realtime;
  if (realtime === undefined) return () => undefined;

  const links = linkCache((accessScopeId) =>
    openLiveLink({
      db,
      accessScopeId,
      createTransport: async () =>
        realtime.createTransport({
          accessScopeId,
          // A separate physical channel per direction keeps the attachment
          // cursor private to this sender, even for simultaneous first edits.
          channelId: 'live-' + await options.deviceId(),
        }),
    }),
  );

  const hasPeer = options.hasPeer ?? (() => peerSessions.peers().length > 0);

  const send = async (scope: AccessScopeId, frames: EncryptedSyncFrame[]): Promise<void> => {
    const link = await links.for(scope);
    const { batches, oversized } = packFrames({
      frames, maxBytes: link.transport.maxMessageBytes, maxFrames: MAX_FRAMES_PER_MESSAGE,
    });
    for (const frame of oversized) {
      appLogger.warn('live frame exceeds the transport ceiling, not sent', {
        operationId: String(frame.operationId),
        byteLength: encodeCatchUpMessage({
          v: CATCH_UP_PROTOCOL_VERSION, kind: 'frames', frames: [frame], final: true,
        }).byteLength,
      });
    }
    for (const batch of batches) {
      if (!batch.length) continue;
      await link.write(encodeCatchUpMessage({
        v: CATCH_UP_PROTOCOL_VERSION, kind: 'frames', frames: batch, final: true,
      }));
      for (const frame of batch) {
        if (frame.entityTable === 'noteAttachments' && frame.kind === 'put') {
          await Dexie.ignoreTransaction(() => link.offerAttachment(frame.entityId));
        }
      }
    }
  };

  const stopObserving = observeLocalFrames(options, hasPeer, send);
  return () => {
    stopObserving();
    links.closeAll();
  };
};
