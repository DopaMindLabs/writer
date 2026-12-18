import type { EncryptedSyncFrame } from './operation.types';
import {
  CATCH_UP_PROTOCOL_VERSION,
  encodeCatchUpMessage,
  MAX_ACKNOWLEDGEMENTS,
  MAX_MANIFESTS,
  MAX_ORIGINS_PER_SCOPE,
  MAX_REQUESTS,
} from './catchUpMessage';
import type { OriginSummary, ScopeManifest } from './scopeManifest';

/**
 * Packing catch-up replies under two ceilings at once: the protocol's
 * frame-count bound (the decoder refuses more) and the transport's message
 * byte budget (the channel refuses more). Counting alone was how a reply
 * whose frames were individually modest still produced one message the
 * channel threw away — killing the exchange mid-reply, before its final
 * marker and so before any acknowledgement.
 *
 * Sizes are measured in encoded bytes, never string length: the payloads are
 * base64 but nothing else in a frame has to be ASCII.
 */

export interface PackedFrames {
  /**
   * Batches in input order, each within both ceilings. Never empty: an empty
   * input packs to one empty batch, because an empty reply still owes the
   * peer its final message.
   */
  batches: EncryptedSyncFrame[][];
  /** Frames that cannot fit a message even alone. The caller decides. */
  oversized: EncryptedSyncFrame[];
}

/** Whether one encoded message fits a transport's stated budget, if any. */
export const fitsMessageBudget = (byteLength: number, maxBytes?: number): boolean =>
  maxBytes === undefined || byteLength <= maxBytes;

// Each origin may need its own request and acknowledgement. Bounding the total
// also covers both extremes, one scope per origin and all origins in one scope.
const originsPerPage = Math.min(
  MAX_MANIFESTS, MAX_ORIGINS_PER_SCOPE, MAX_REQUESTS, MAX_ACKNOWLEDGEMENTS,
);

const manifestEnvelope = encodeCatchUpMessage({
  v: CATCH_UP_PROTOCOL_VERSION, kind: 'manifest', manifests: [],
}).byteLength;

/** Reserve the scope id for every origin as a request repeats it. Allow for a
 * peer whose timestamp and count need more digits than the advertised ones. */
const originBytes = (accessScopeId: string, origin: OriginSummary): number => {
  const encoder = new TextEncoder();
  const manifest = { accessScopeId, origins: [origin] };
  const request = {
    accessScopeId, originDeviceId: origin.originDeviceId,
    after: { millis: -Number.MAX_VALUE, counter: -Number.MAX_VALUE },
    seenCount: Number.MAX_SAFE_INTEGER,
  };
  return Math.max(
    encoder.encode(JSON.stringify(manifest)).byteLength,
    encoder.encode(JSON.stringify(request)).byteLength,
  );
};

/** Even an empty device sends one page so its peer can complete the exchange. */
export const packManifestPages = (
  manifests: readonly ScopeManifest[], maxBytes?: number,
): ScopeManifest[][] => {
  const pages: ScopeManifest[][] = [];
  let page = new Map<string, OriginSummary[]>();
  let count = 0;
  let bytes = manifestEnvelope;
  const finish = (): void => {
    pages.push(Array.from(page, ([accessScopeId, origins]) => ({ accessScopeId, origins })));
    page = new Map();
    count = 0;
    bytes = manifestEnvelope;
  };
  for (const { accessScopeId, origins } of manifests) {
    for (const origin of origins) {
      const cost = maxBytes === undefined ? 0 : originBytes(accessScopeId, origin);
      if (!fitsMessageBudget(manifestEnvelope + cost, maxBytes)) {
        throw new RangeError('A single sync origin exceeds the transport message budget');
      }
      if (count === originsPerPage || !fitsMessageBudget(bytes + cost, maxBytes)) finish();
      const group = page.get(accessScopeId) ?? [];
      group.push(origin);
      page.set(accessScopeId, group);
      count += 1;
      bytes += cost + 1; // Reserve a comma before any subsequent entry.
    }
  }
  finish();
  return pages;
};

/**
 * What the envelope costs before any frame is in it, measured with the longer
 * `final` flag so the budget holds for either value.
 */
const envelopeBytes = (): number =>
  encodeCatchUpMessage({
    v: CATCH_UP_PROTOCOL_VERSION,
    kind: 'frames',
    frames: [],
    final: false,
  }).byteLength;

/** One frame's cost inside the array: its own JSON plus a separator. */
const frameBytes = (frame: EncryptedSyncFrame): number =>
  new TextEncoder().encode(JSON.stringify(frame)).byteLength + 1;

export const packFrames = (options: {
  frames: readonly EncryptedSyncFrame[];
  maxFrames: number;
  maxBytes?: number;
}): PackedFrames => {
  const { frames, maxFrames, maxBytes } = options;
  const budget = maxBytes === undefined ? undefined : maxBytes - envelopeBytes();

  const batches: EncryptedSyncFrame[][] = [];
  const oversized: EncryptedSyncFrame[] = [];
  let current: EncryptedSyncFrame[] = [];
  let currentBytes = 0;

  const closeCurrent = (): void => {
    if (current.length > 0) batches.push(current);
    current = [];
    currentBytes = 0;
  };

  for (const frame of frames) {
    const cost = budget === undefined ? 0 : frameBytes(frame);
    if (budget !== undefined && cost > budget) {
      oversized.push(frame);
      continue;
    }
    const overCount = current.length >= maxFrames;
    const overBytes = budget !== undefined && currentBytes + cost > budget;
    if (overCount || overBytes) closeCurrent();
    current.push(frame);
    currentBytes += cost;
  }
  closeCurrent();

  if (batches.length === 0) batches.push([]);
  return { batches, oversized };
};
