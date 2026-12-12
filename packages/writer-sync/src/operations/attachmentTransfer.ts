import { fromBase64Url, toBase64Url } from '../crypto/base64url';
import type { AttachmentChunkManifest } from './operation.types';
import {
  ChunkIntegrityError,
  assembleChunks,
  missingChunkIndices,
  verifyChunk,
} from './attachmentChunking';
import {
  CATCH_UP_PROTOCOL_VERSION,
  MAX_REQUESTED_CHUNKS,
  type AttachmentChunkPayload,
  type CatchUpMessage,
} from './catchUpMessage';

/**
 * Exchanges attachment chunks during catch-up. The receiver requests and
 * verifies missing chunks, persists partial progress and bounds concurrent
 * assemblies to protect memory.
 */

/** 128 KiB leaves room for base64url expansion within the 256 KiB frame limit. */
export const TRANSFER_CHUNK_BYTES = 131_072;

/** How many attachments this device will assemble at once. */
export const MAX_INFLIGHT_ATTACHMENTS = 8;

/** Raised when an offer page breaks the shared catalogue cursor. */
export class AttachmentCursorError extends Error {
  readonly expected: number | null;
  readonly received: number;

  constructor(options: { expected: number | null; received: number }) {
    super(
      options.expected === null
        ? `Attachment cursor ${String(options.received)} arrived where no page was expected`
        : `Attachment cursor ${String(options.received)} is not the expected ${String(options.expected)}`,
    );
    this.name = 'AttachmentCursorError';
    this.expected = options.expected;
    this.received = options.received;
  }
}

/** A peer has said it cannot serve a chunk this device is waiting on. */
export class StalledAttachmentTransferError extends Error {
  constructor(attachmentId: string, indices: readonly number[]) {
    super(
      `Attachment ${attachmentId} cannot complete: the peer holds none of chunk(s) ${indices.join(', ')}`,
    );
    this.name = 'StalledAttachmentTransferError';
  }
}

export interface AttachmentTransferPorts {
  /** Check the offer against the operation this device is waiting for. */
  acceptManifest?: (manifest: AttachmentChunkManifest) => Promise<boolean>;
  /**
   * Write, resolving once the bearer has taken it. Serving chunks uses this so
   * the holder moves at the channel's pace; without it a legal request of 256
   * chunks outruns the outbox and fails a session neither peer misused.
   */
  sendWhenReady?: (message: CatchUpMessage) => Promise<void>;
  /** Which chunks of an attachment this device already holds. */
  heldChunkIndices: (attachmentId: string) => Promise<ReadonlySet<number>>;
  /** One chunk of an attachment this device can serve, or `undefined`. */
  readChunk: (options: {
    attachmentId: string;
    index: number;
  }) => Promise<Uint8Array | undefined>;
  /** Store content that has been assembled and verified whole. */
  saveAttachment: (options: { attachmentId: string; content: Uint8Array }) => Promise<void>;
  /**
   * Persist one verified chunk the moment it arrives — the incremental storage
   * §10 of the frame protocol demands, and what `heldChunkIndices` reads on a
   * later transfer so an interrupted one resumes from the gap. Optional only
   * for a host that keeps no partial state and accepts restarting instead.
   */
  saveChunk?: (options: {
    attachmentId: string;
    index: number;
    bytes: Uint8Array;
  }) => Promise<void>;
  send: (message: CatchUpMessage) => void;
  /** Diagnostics for a refused offer or chunk. */
  onRejected?: (attachmentId: string, reason: unknown) => void;
  /**
   * An offer this device considered is finished with: fetched, already held,
   * refused or abandoned. Every outcome reaches it, including one that started
   * no transfer, so per-offer state a host set up in `heldChunkIndices` is
   * released here rather than kept for the life of the session.
   */
  onSettled?: (attachmentId: string) => void;
}

export interface AttachmentTransfer {
  /** Offer what this device can serve, a page at a time. */
  offer: (manifests: readonly AttachmentChunkManifest[]) => void;
  /** Handle one attachment message from the peer. */
  receive: (message: CatchUpMessage) => Promise<void>;
}

/** Offer pages match the receiver's bounded assembly capacity. */
export const MAX_OFFERS_PER_PAGE = MAX_INFLIGHT_ATTACHMENTS;

interface InFlight {
  manifest: AttachmentChunkManifest;
  /** Chunks received from the peer during this transfer. */
  chunks: Map<number, Uint8Array>;
  /** Chunks this device already held when the offer arrived. */
  held: ReadonlySet<number>;
  /** The page currently asked for, and not yet answered. */
  requested: Set<number>;
}

/** The page of offers this device is working through, and where it ends. */
interface OfferPage {
  cursor: number;
  /** Attachments from this page not yet complete, held or refused. */
  outstanding: Set<string>;
}

const requestFor = (options: {
  attachmentId: string;
  indices: readonly number[];
}): CatchUpMessage => ({
  v: CATCH_UP_PROTOCOL_VERSION,
  kind: 'attachment-request',
  attachmentId: options.attachmentId,
  indices: options.indices.slice(0, MAX_REQUESTED_CHUNKS),
});

/** What this transfer still lacks, in order. */
const outstandingFor = (pending: InFlight): number[] =>
  missingChunkIndices({
    manifest: pending.manifest,
    have: new Set([...pending.held, ...pending.chunks.keys()]),
  });

/** Requests the next missing-chunk page after the current page settles. */
const requestNextPage = (options: {
  ports: AttachmentTransferPorts;
  pending: InFlight;
}): void => {
  const { ports, pending } = options;
  const page = outstandingFor(pending)
    .filter((index) => !pending.requested.has(index))
    .slice(0, MAX_REQUESTED_CHUNKS);
  if (page.length === 0) return;
  pending.requested = new Set(page);
  ports.send(requestFor({ attachmentId: pending.manifest.attachmentId, indices: page }));
};

type InFlightMap = Map<string, InFlight>;

interface TransferContext {
  ports: AttachmentTransferPorts;
  inFlight: InFlightMap;
  /** What this device is being offered, page by page. */
  page: OfferPage | null;
  /** Where the next page of offers must start for this device to take it. */
  expectedOfferCursor: number;
  /** What this device has to offer, and how far the peer has read it. */
  catalogue: readonly AttachmentChunkManifest[];
  /** The manifest each attachment was last offered with: all a request is served. */
  offered: Map<string, AttachmentChunkManifest>;
  /**
   * The cursor the peer must answer the page in flight with, or `null` when
   * this device is not waiting to be asked for anything.
   */
  awaitingCursor: number | null;
}

/** Settles one offer and advances when every offer on the page has settled. */
const settle = (context: TransferContext, attachmentId: string): void => {
  const { page, ports } = context;
  ports.onSettled?.(attachmentId);
  if (page === null) return;
  page.outstanding.delete(attachmentId);
  if (page.outstanding.size > 0) return;
  context.page = null;
  ports.send({
    v: CATCH_UP_PROTOCOL_VERSION,
    kind: 'attachment-offer-next',
    cursor: page.cursor,
  });
};

/**
 * Send one page of the catalogue, if it has one to send.
 *
 * What the peer must answer with is recorded as the page goes out: a catalogue
 * that has run out expects nothing further, so a later ask is unsolicited
 * rather than the next page.
 */
const offerPage = (context: TransferContext, cursor: number): void => {
  const manifests = context.catalogue.slice(cursor, cursor + MAX_OFFERS_PER_PAGE);
  context.awaitingCursor = manifests.length === 0 ? null : cursor + manifests.length;
  if (manifests.length === 0) return;
  context.ports.send({
    v: CATCH_UP_PROTOCOL_VERSION,
    kind: 'attachment-offer',
    cursor,
    manifests: [...manifests],
  });
};

/** Decide whether to accept an offered attachment, and ask for its gaps. */
const consider = async (
  context: TransferContext,
  manifest: AttachmentChunkManifest,
): Promise<void> => {
  const { ports, inFlight } = context;
  if (inFlight.has(manifest.attachmentId)) return;
  if (ports.acceptManifest && !(await ports.acceptManifest(manifest))) {
    settle(context, manifest.attachmentId);
    return;
  }
  const have = await ports.heldChunkIndices(manifest.attachmentId);
  const missing = missingChunkIndices({ manifest, have });
  // Nothing to fetch: this one is settled the moment it is offered.
  if (missing.length === 0) {
    settle(context, manifest.attachmentId);
    return;
  }
  if (inFlight.size >= MAX_INFLIGHT_ATTACHMENTS) {
    ports.onRejected?.(
      manifest.attachmentId,
      new Error('too many attachments already in flight'),
    );
    settle(context, manifest.attachmentId);
    return;
  }
  const pending: InFlight = {
    manifest,
    chunks: new Map(),
    held: have,
    requested: new Set(),
  };
  inFlight.set(manifest.attachmentId, pending);
  requestNextPage({ ports, pending });
};

/** Take the page of offers the peer sent, if it is the page this device awaits. */
const takeOfferPage = async (
  context: TransferContext,
  message: Extract<CatchUpMessage, { kind: 'attachment-offer' }>,
): Promise<void> => {
  // A page while one is still outstanding, or a page offering nothing, is not
  // a position this device can move to — there is no cursor it would be at.
  if (context.page !== null || message.manifests.length === 0) {
    throw new AttachmentCursorError({ expected: null, received: message.cursor });
  }
  if (message.cursor !== context.expectedOfferCursor) {
    throw new AttachmentCursorError({
      expected: context.expectedOfferCursor,
      received: message.cursor,
    });
  }
  const cursor = message.cursor + message.manifests.length;
  context.expectedOfferCursor = cursor;
  // A page is worked through as a unit, so what is outstanding is known before
  // any of it is considered.
  context.page = {
    cursor,
    outstanding: new Set(message.manifests.map((one) => one.attachmentId)),
  };
  for (const manifest of message.manifests) await consider(context, manifest);
};

/** Serve the page after the one the peer has settled, if that is what it asked for. */
const takeOfferNext = (context: TransferContext, cursor: number): void => {
  if (context.awaitingCursor === null || cursor !== context.awaitingCursor) {
    throw new AttachmentCursorError({ expected: context.awaitingCursor, received: cursor });
  }
  offerPage(context, cursor);
};

/**
 * One chunk exactly as it was offered, or `undefined`. The store may have
 * replaced the ciphertext since — a scope move reseals it for another scope —
 * and a link carries only what it offered, never what took its place.
 */
const offeredChunk = async (options: {
  ports: AttachmentTransferPorts;
  manifest: AttachmentChunkManifest;
  index: number;
}): Promise<Uint8Array | undefined> => {
  const { ports, manifest, index } = options;
  const bytes = await ports.readChunk({ attachmentId: manifest.attachmentId, index });
  if (bytes === undefined) return undefined;
  try {
    await verifyChunk({ manifest, index, bytes });
  } catch (error) {
    if (error instanceof ChunkIntegrityError) return undefined;
    throw error;
  }
  return bytes;
};

/**
 * Sends requested chunks of an attachment this transfer offered, and explicitly
 * reports the indices it cannot serve as offered. A request for anything it
 * never offered is not its to answer: another transfer on the same link may
 * have offered it, and a refusal from this one would end that transfer.
 */
const serve = async (
  context: TransferContext,
  attachmentId: string,
  indices: readonly number[],
): Promise<void> => {
  const { ports } = context;
  const manifest = context.offered.get(attachmentId);
  if (manifest === undefined) return;
  const unavailable: number[] = [];
  // One chunk at a time, each awaiting the bearer. A page may legally hold 256
  // of them, which is more than any outbox should be asked to swallow at once:
  // the request is not too large, only faster than the channel.
  const write =
    ports.sendWhenReady ??
    ((message: CatchUpMessage) => {
      ports.send(message);
      return Promise.resolve();
    });
  for (const index of indices.slice(0, MAX_REQUESTED_CHUNKS)) {
    const bytes = await offeredChunk({ ports, manifest, index });
    if (bytes === undefined) {
      unavailable.push(index);
      continue;
    }
    await write({
      v: CATCH_UP_PROTOCOL_VERSION,
      kind: 'attachment-chunk',
      chunk: { attachmentId, index, bytes: toBase64Url(bytes) },
    });
  }
  if (unavailable.length === 0) return;
  ports.send({
    v: CATCH_UP_PROTOCOL_VERSION,
    kind: 'attachment-unavailable',
    attachmentId,
    indices: unavailable,
  });
};

/** Reassembles and re-verifies both persisted and newly received chunks. */
const complete = async (
  ports: AttachmentTransferPorts,
  pending: InFlight,
): Promise<void> => {
  const { manifest } = pending;
  const chunks = new Map(pending.chunks);
  for (const index of pending.held) {
    if (chunks.has(index)) continue;
    const bytes = await ports.readChunk({ attachmentId: manifest.attachmentId, index });
    if (bytes === undefined) continue;
    await verifyChunk({ manifest, index, bytes });
    chunks.set(index, bytes);
  }
  const content = await assembleChunks({ manifest, chunks });
  await ports.saveAttachment({ attachmentId: manifest.attachmentId, content });
};

/**
 * Give up on a transfer the peer has said it cannot finish.
 *
 * Dropped rather than kept waiting, so a later offer — from this peer once it
 * holds the chunk, or from another that does — starts it again.
 */
const abandon = (
  context: TransferContext,
  attachmentId: string,
  indices: readonly number[],
): void => {
  const { ports, inFlight } = context;
  if (!inFlight.delete(attachmentId)) return;
  ports.onRejected?.(attachmentId, new StalledAttachmentTransferError(attachmentId, indices));
  settle(context, attachmentId);
};

/** Verify and keep one inbound chunk, completing the transfer when it closes the gap. */
const take = async (
  context: TransferContext,
  chunk: AttachmentChunkPayload,
): Promise<void> => {
  const { ports, inFlight } = context;
  const pending = inFlight.get(chunk.attachmentId);
  // A chunk for something never offered and never requested is discarded: a peer
  // does not get to push files this device did not ask for.
  if (pending === undefined) return;
  try {
    const bytes = fromBase64Url(chunk.bytes);
    await verifyChunk({ manifest: pending.manifest, index: chunk.index, bytes });
    pending.chunks.set(chunk.index, bytes);
    // Persisted only after verification: a stored chunk is later read back as
    // evidence of progress, and an unverified one would be forged progress.
    await ports.saveChunk?.({
      attachmentId: chunk.attachmentId,
      index: chunk.index,
      bytes,
    });
    pending.requested.delete(chunk.index);
    if (outstandingFor(pending).length === 0) {
      await complete(ports, pending);
      inFlight.delete(chunk.attachmentId);
      settle(context, chunk.attachmentId);
      return;
    }
    // Only once the page in flight has been answered in full: asking per chunk
    // would have the peer serve indices it is already serving.
    if (pending.requested.size === 0) requestNextPage({ ports, pending });
  } catch (reason) {
    // The whole transfer is abandoned rather than partially kept: a chunk that
    // fails verification means the offer cannot be trusted as a whole.
    inFlight.delete(chunk.attachmentId);
    ports.onRejected?.(chunk.attachmentId, reason);
    settle(context, chunk.attachmentId);
  }
};

export const createAttachmentTransfer = (
  ports: AttachmentTransferPorts,
): AttachmentTransfer => {
  const context: TransferContext = {
    ports,
    inFlight: new Map(),
    page: null,
    expectedOfferCursor: 0,
    catalogue: [],
    offered: new Map(),
    awaitingCursor: null,
  };

  return {
    offer: (manifests) => {
      // Held, and sent one page at a time: the receiver takes only what it can
      // assemble at once, and asks for the next page when it has room. Sending
      // the whole catalogue would have every offer past the first few refused
      // and never repeated.
      //
      // The catalogue is append-only for the life of the session, because the
      // receiver's cursor is monotonic for the life of the session: a later
      // offer — a live link naming attachments one by one as they are written —
      // continues from where the peer is, never restarts at zero, which the
      // peer refuses as a replay. While a round-trip is in flight the appended
      // entries simply wait; the peer's next ask serves them.
      const start = context.catalogue.length;
      context.catalogue = [...context.catalogue, ...manifests];
      for (const manifest of manifests) context.offered.set(manifest.attachmentId, manifest);
      if (context.awaitingCursor === null) offerPage(context, start);
    },

    receive: async (message) => {
      switch (message.kind) {
        case 'attachment-offer':
          return takeOfferPage(context, message);
        case 'attachment-offer-next':
          takeOfferNext(context, message.cursor);
          return;
        case 'attachment-request':
          return serve(context, message.attachmentId, message.indices);
        case 'attachment-chunk':
          return take(context, message.chunk);
        case 'attachment-unavailable':
          abandon(context, message.attachmentId, message.indices);
          return;
        case 'manifest':
        case 'request':
        case 'frames':
        case 'frames-next':
        case 'ack':
          return;
      }
    },
  };
};
