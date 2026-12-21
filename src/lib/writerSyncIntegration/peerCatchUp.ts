import {
  JOURNAL_RETENTION_DEFAULT_DAYS,
  retentionCutoff,
  startCatchUpSession,
  type CatchUpPorts,
} from 'writer-sync/operations';
import { createTrustedFrameVerifier, sameIdentityKey } from 'writer-sync/crypto';
import { PairingError, PairingErrorCode } from 'writer-sync/pairing';
import {
  CONTROL_CHANNEL,
  createWebRtcTransport,
  splitPairingChannel,
  type DataChannelLike,
  type PeerSession,
} from 'writer-sync/providers/webrtc';
import {
  TrustedDeviceStatus,
  type DeviceId,
  type TrustedDeviceRegistry,
} from 'writer-sync/core';
import type { LoremDB } from '@/db/LoremDB';
import { appLogger } from '@/lib/appLogger';
import { deviceKeyProvider } from '@/lib/cloud/crypto/keyStore';
import {
  runRootSecretHandover,
  type RootHandoverOutcome,
  type SecretHandoverSession,
} from './rootSecretHandover';
import { createTrustedDeviceStore } from './trustedDeviceStore';
import { peerLinkStatus } from './peerLinkStatus';
import { peerSessions } from './peerSessionRegistry';
import { getJournalRetentionDaysFor } from './journalRetentionPreference';
import { currentPrincipal } from './writerEntityMetadata';
import { recordPeerAcknowledgement } from './materialisation/acknowledgeDeletions';
import { createWriterOperationStore } from './materialisation/writerOperationStore';
import { seenOperations } from './materialisation/seenOperations';
import { createWriterFullState } from './materialisation/writerFullState';
import { writerJournalDeps } from './materialisation/writerJournalDeps';
import { sweepUnappliedFrames } from './materialisation/frameIngestion';
import { createAttachmentChunkStore } from './attachmentChunkStore';

/**
 * Connects a paired peer session to Writer's app-lifetime sync process.
 * Verified frames enter the shared journal and materialisation sweep, preserving
 * idempotence when more than one provider delivers the same operation.
 */

/**
 * Returns the scopes available for catch-up from both current frames and
 * receipts, including attachments whose operation was compacted.
 */
const accessibleScopeIds = async (db: LoremDB): Promise<string[]> => {
  if (!deviceKeyProvider.hasAnyKey()) return [];
  const scopes = new Set((await seenOperations(db)).map((operation) => operation.accessScopeId));
  return [...scopes]
    .filter(
      (accessScopeId) =>
        deviceKeyProvider.keyFor({
          accessScopeId,
          table: 'spaces',
          primaryKey: accessScopeId,
          operation: 'read',
        }) !== null,
    );
};

export interface AdoptedPeer {
  session: PeerSession;
  /**
   * Which device is on the other end. An acknowledgement names the operations a
   * peer holds but never says who is speaking — that is the connection itself —
   * so the identity pairing authenticated has to be carried in.
   */
  deviceId: DeviceId;
  /** A reconnect must prove this active identity and the existing shared key. */
  expectedDeviceId?: DeviceId;
  /** Present for every exchange confirmed in the pairing dialog. */
  secretHandover?: SecretHandoverSession;
  /** A fresh pairing succeeds only after the registry write commits. */
  onTrustSettled?: (trusted: boolean, failure?: PairingError) => void;
}

export interface PeerCatchUp {
  /**
   * Adopts a confirmed peer session. Trust is persisted only after root-secret
   * transfer succeeds; a known device presenting a different key is rejected.
   */
  adopt: (peer: AdoptedPeer) => Promise<void>;
  /** Close every adopted session. */
  stop: () => void;
}

interface CatchUpPortsOptions {
  db: LoremDB;
  peer: AdoptedPeer;
  registry: TrustedDeviceRegistry;
  /** This device's retention window, as it stood when catch-up was adopted. */
  retentionDays: () => number;
}

/**
 * What the exchange is allowed to reach: this device's journal, keys and
 * registry. Sending is the transport's, so the session supplies it.
 */
const catchUpPorts = ({
  db,
  peer,
  registry,
  retentionDays,
}: CatchUpPortsOptions): Omit<CatchUpPorts, 'send'> => ({
  journal: createWriterOperationStore(db),
  // The manifest's source. Not the journal: compaction drops frames every peer
  // holds, and a manifest that shrinks with them makes the peer re-author the
  // scope as fresh frames on every session.
  seenOperations: () => seenOperations(db),
  accessibleScopeIds: () => accessibleScopeIds(db),
  // Stage 1 derives one content key for every scope, so a device holding the
  // root secret can read any scope it is offered. Answering from the scopes it
  // already holds would leave a freshly paired device — which holds none — asking
  // for nothing, and so never receiving the first scope that would let it ask.
  canAccessScope: () => deviceKeyProvider.hasAnyKey(),
  attachments: createAttachmentChunkStore(db),
  verifySignature: createTrustedFrameVerifier(registry),
  // A peer the journal cannot honestly answer is served the scope as it stands
  // now. Without this it would get the surviving tail of history and be told it
  // was caught up, which is the one wrong answer to that request.
  fullState: createWriterFullState({ db, ...writerJournalDeps }),
  retentionCutoff: () => retentionCutoff({ retentionDays: retentionDays(), now: Date.now() }),
  recordPeerAcknowledgement: (acknowledgement) =>
    recordPeerAcknowledgement({
      db,
      registry,
      acknowledgement: {
        // The peer on this connection is what has read up to here; the origin is
        // whose operations it read. Conflating the two would credit an
        // acknowledgement to the wrong device and let compaction drop frames that
        // peer never received.
        deviceId: peer.deviceId,
        accessScopeId: acknowledgement.accessScopeId,
        originDeviceId: acknowledgement.originDeviceId,
        operationId: acknowledgement.operationId,
      },
    }),
  // New frames are journalled, not applied: the shared sweep is what applies
  // them, and it is what makes double delivery harmless.
  onFramesJournalled: () => {
    const finish = peerLinkStatus.beginSync(peer.deviceId);
    void sweepUnappliedFrames(db).catch((error: unknown) => {
      appLogger.warn('materialising peer frames failed', error);
    }).finally(finish);
  },
  onRejectedFrame: (frame, reason) => {
    appLogger.warn('refused a frame from a peer', {
      operationId: frame.operationId,
      reason,
    });
  },
  // Storage refused a frame this device wanted. Named apart from a refusal
  // because it is this device's problem, not the peer's, and because the peer
  // is deliberately not told the frame landed.
  onUnstoredFrame: (frame, reason) => {
    appLogger.warn('could not store a frame from a peer', {
      operationId: frame.operationId,
      reason,
    });
  },
  onUndeliverableFrame: (frame, reason) => {
    appLogger.warn('a frame for the peer exceeds the transport ceiling', {
      operationId: frame.operationId,
      reason,
    });
  },
});

/** Runs `listener` once the channel reaches its writable state. */
const whenOpen = (channel: DataChannelLike, run: () => void): (() => void) => {
  const remove = (): void => { channel.removeEventListener('open', onOpen); };
  const onOpen = (): void => {
    remove();
    run();
  };
  if (channel.readyState === 'open') run();
  else channel.addEventListener('open', onOpen);
  return remove;
};

/** Watch one control channel, including one created before confirmation. */
const openChannelOnce = (
  session: PeerSession,
  listener: (channel: DataChannelLike) => void,
): (() => void) => {
  let removeOpen: () => void = () => undefined;
  const deliver = (channel: DataChannelLike): void => {
    removeOpen = whenOpen(channel, () => { listener(channel); });
  };
  const existing = session.channel();
  if (existing !== null) {
    deliver(existing);
    return removeOpen;
  }
  const unsubscribe = session.onChannel((channel) => {
    unsubscribe();
    deliver(channel);
  });
  return () => {
    unsubscribe();
    removeOpen();
  };
};

interface PairingPhaseOptions {
  channel: DataChannelLike;
  handover: SecretHandoverSession;
  signal: AbortSignal;
  /** The root secret crossed. Nothing before this point may be relied upon. */
  onHandedOver: (channel: DataChannelLike) => void;
  /** It ended any other way — expired, timed out, cancelled or failed. */
  onAborted: (outcome: RootHandoverOutcome) => void;
}

/**
 * Completes root-secret transfer before catch-up. The split channel buffers sync
 * messages until the receiving device can resolve its scopes and keys.
 */
const runPairingPhase = ({
  channel,
  handover,
  signal,
  onHandedOver,
  onAborted,
}: PairingPhaseOptions): void => {
  const { rootTransfer, catchUp } = splitPairingChannel({
    channel,
    onOverflow: (protocol) => {
      appLogger.warn('a peer sent more than the pairing channel holds', { protocol });
    },
  });
  const running = runRootSecretHandover({
    channel: rootTransfer,
    session: handover,
    onCompleted: () => {
      signal.removeEventListener('abort', running.stop);
      onHandedOver(catchUp);
    },
    onAborted,
  });
  if (!signal.aborted) signal.addEventListener('abort', running.stop, { once: true });
};

const requireReconnect = async (runtime: PeerRuntime, peer: AdoptedPeer, commit: boolean): Promise<void> => {
  const principal = await currentPrincipal();
  const matches = await runtime.db.transaction('rw', runtime.db.trustedDevices, async () => {
    const known = await runtime.registry.find(peer.deviceId);
    if (known?.status !== TrustedDeviceStatus.Active || known.principalId !== principal) return false;
    const remote = peer.secretHandover?.peer;
    if (!remote || remote.deviceId !== peer.expectedDeviceId || peer.deviceId !== remote.deviceId) return false;
    if (!sameIdentityKey(known.publicIdentityJwk, remote.publicIdentityJwk)) return false;
    if (!deviceKeyProvider.current() || !runtime.sessions.has(peer.session)) return false;
    if (commit) await runtime.db.trustedDevices.update(peer.deviceId, { lastSessionAt: Date.now() });
    return true;
  });
  if (!matches) throw new PairingError(PairingErrorCode.ReconnectMismatch);
};

/** Reject a changed identity before sending any key material. */
const verifyIdentity = async (runtime: PeerRuntime, peer: AdoptedPeer): Promise<void> => {
  if (peer.expectedDeviceId !== undefined) return requireReconnect(runtime, peer, false);
  const existing = await runtime.registry.find(peer.deviceId);
  const remote = peer.secretHandover?.peer;
  if (existing && remote && !sameIdentityKey(existing.publicIdentityJwk, remote.publicIdentityJwk)) {
    throw new PairingError(PairingErrorCode.TrustedKeyMismatch);
  }
};

/** Persists the authenticated peer after root transfer, reactivating known identities. */
const commitTrust = async (
  runtime: PeerRuntime,
  peer: AdoptedPeer,
): Promise<void> => {
  if (peer.expectedDeviceId !== undefined) return requireReconnect(runtime, peer, true);
  const { registry } = runtime;
  const { secretHandover } = peer;
  if (secretHandover === undefined) return;
  const now = Date.now();
  if ((await registry.find(peer.deviceId)) !== null) {
    await registry.refreshTrust({
      deviceId: peer.deviceId,
      publicIdentityJwk: secretHandover.peer.publicIdentityJwk,
      at: now,
    });
    return;
  }
  await registry.trust({
    deviceId: peer.deviceId,
    publicIdentityJwk: secretHandover.peer.publicIdentityJwk,
    principalId: await currentPrincipal(),
    addedAt: now,
    lastSessionAt: now,
    displayName: '',
    status: TrustedDeviceStatus.Active,
    acknowledgedOperations: {},
  });
};

/** Adopts peer-opened scope channels after trust has been committed. */
const listenForScopeChannels = (
  peer: AdoptedPeer,
  exchangeOver: (channel: DataChannelLike, live?: boolean) => void,
): void => {
  peer.session.onAnyChannel((channel) => {
    if (channel.label === CONTROL_CHANNEL) return;
    // onAnyChannel announces locally opened channels too. Their attachment
    // catalogue already belongs to livePeerSync. Only receive on the reverse
    // direction, and leave the manifest exchange on the control channel.
    const purpose = channel.label.slice(channel.label.lastIndexOf('/') + 1);
    const live = purpose.startsWith('live-');
    if (live && purpose !== 'live-' + String(peer.deviceId)) return;
    whenOpen(channel, () => {
      exchangeOver(channel, live);
    });
  });
};

/** Caches the stored retention window for the synchronous catch-up port. */
const trackRetentionDays = (db: LoremDB): (() => number) => {
  let days = JOURNAL_RETENTION_DEFAULT_DAYS;
  void getJournalRetentionDaysFor(db)
    .then((stored) => {
      days = stored;
    })
    .catch((error: unknown) => {
      appLogger.warn('reading the journal retention window failed', error);
    });
  return () => days;
};

/** Everything one `PeerCatchUp` holds, so its phases can be read on their own. */
interface PeerRuntime {
  db: LoremDB;
  registry: TrustedDeviceRegistry;
  retentionDays: () => number;
  sessions: Map<PeerSession, AbortController>;
}

const exchangeOverFor =
  (runtime: PeerRuntime, peer: AdoptedPeer) =>
  (channel: DataChannelLike, live = false): void => {
    const { db, registry, retentionDays } = runtime;
    const lifetime = runtime.sessions.get(peer.session);
    if (!lifetime) return;
    const exchange = startCatchUpSession({
      receiveOnly: live,
      transport: createWebRtcTransport(channel),
      ports: catchUpPorts({ db, peer, registry, retentionDays }),
      onError: (error: unknown) => {
        appLogger.warn('peer catch-up failed', error);
      },
    });
    if (!live) void exchange.opened.finally(peerLinkStatus.beginSync(peer.deviceId));
    const stop = (): void => {
      lifetime.signal.removeEventListener('abort', stop);
      channel.removeEventListener('close', stop);
      exchange.stop();
    };
    lifetime.signal.addEventListener('abort', stop);
    channel.addEventListener('close', stop);
  };

const discard = (runtime: PeerRuntime, peer: AdoptedPeer, failure?: unknown): void => {
  const lifetime = runtime.sessions.get(peer.session);
  if (!lifetime) return;
  runtime.sessions.delete(peer.session);
  lifetime.abort();
  peer.onTrustSettled?.(false, failure instanceof PairingError ? failure : undefined);
  peerSessions.remove(peer.session);
  peer.session.close();
};

/**
 * Grant sync authority: publish the session and take up the peer's scope
 * channels. Called once trust is committed, never before.
 */
const beginTrustedPhase = (
  runtime: PeerRuntime,
  { session, deviceId }: AdoptedPeer,
): ((channel: DataChannelLike) => void) => {
  // Sync must never retain the exchange's private key or dialog callbacks.
  const peer = { session, deviceId };
  const exchangeOver = exchangeOverFor(runtime, peer);
  peerSessions.add({ session: peer.session, deviceId: peer.deviceId });
  listenForScopeChannels(peer, exchangeOver);
  return exchangeOver;
};

const onHandedOver = async (
  runtime: PeerRuntime,
  peer: AdoptedPeer,
  channel: DataChannelLike,
): Promise<void> => {
  const lifetime = runtime.sessions.get(peer.session);
  if (!lifetime) return;
  const { signal } = lifetime;
  const interrupt = (): void => {
    discard(runtime, peer, new PairingError(PairingErrorCode.Interrupted));
  };
  signal.addEventListener('abort', interrupt, { once: true });
  try {
    await commitTrust(runtime, peer);
  } catch (error) {
    if (signal.aborted) return;
    appLogger.warn('recording a paired device failed', {
      code: error instanceof PairingError ? error.code : 'storage',
    });
    discard(runtime, peer, error);
    return;
  } finally {
    signal.removeEventListener('abort', interrupt);
  }
  if (signal.aborted) return;
  peer.onTrustSettled?.(true);
  beginTrustedPhase(runtime, peer)(channel);
};

const CHANNEL_TIMEOUT_MS = 30_000;

const abortReason = (outcome: RootHandoverOutcome): unknown => {
  if (outcome.status === 'failed') return outcome.error;
  if (outcome.status === 'timed-out') return new PairingError(PairingErrorCode.Interrupted);
  return undefined;
};

const waitForControl = (
  runtime: PeerRuntime,
  peer: AdoptedPeer,
  signal: AbortSignal,
): void => {
  const handover = peer.secretHandover;
  if (!handover) return;
  const expiresAt = handover.peer.expiresAt;
  const deadline = Math.min(Date.now() + CHANNEL_TIMEOUT_MS, expiresAt);
  const timeout = (): void => {
    if (Date.now() >= expiresAt) {
      handover.onExpired?.();
      discard(runtime, peer);
    } else {
      discard(runtime, peer, new PairingError(PairingErrorCode.LocalConnectivity));
    }
  };
  if (Date.now() >= deadline) {
    timeout();
    return;
  }
  const timer = setTimeout(timeout, deadline - Date.now());
  const cancel = (): void => {
    clearTimeout(timer);
    unsubscribe();
    discard(runtime, peer, new PairingError(PairingErrorCode.Cancelled));
  };
  // An existing channel can open synchronously and remove this listener immediately.
  signal.addEventListener('abort', cancel, { once: true });
  const unsubscribe = openChannelOnce(peer.session, (channel) => {
    clearTimeout(timer);
    signal.removeEventListener('abort', cancel);
    if (signal.aborted) return;
    if (Date.now() >= deadline) {
      timeout();
      return;
    }
    handover.onChannelOpen?.();
    runPairingPhase({
      channel, signal,
      handover: { ...handover, reconnecting: peer.expectedDeviceId !== undefined },
      onHandedOver: (catchUp) => { void onHandedOver(runtime, peer, catchUp); },
      onAborted: (outcome) => {
        appLogger.warn('a pairing ended without the root moving', { status: outcome.status });
        discard(runtime, peer, abortReason(outcome));
      },
    });
  });
};

const watchSession = (runtime: PeerRuntime, session: PeerSession): AbortController => {
  const lifetime = new AbortController();
  runtime.sessions.set(session, lifetime);
  const unsubscribe = session.onLinkStateChange((state) => {
    if (state !== 'closed') return;
    lifetime.abort();
    runtime.sessions.delete(session);
  });
  lifetime.signal.addEventListener('abort', unsubscribe, { once: true });
  return lifetime;
};

const adoptPeer = async (runtime: PeerRuntime, peer: AdoptedPeer): Promise<void> => {
  if (runtime.sessions.has(peer.session)) return;
  const { signal } = watchSession(runtime, peer.session);
  if (peer.secretHandover === undefined && peer.expectedDeviceId === undefined) {
    const cancel = openChannelOnce(peer.session, beginTrustedPhase(runtime, peer));
    signal.addEventListener('abort', cancel, { once: true });
    return;
  }
  try {
    await verifyIdentity(runtime, peer);
    if (signal.aborted) throw new PairingError(PairingErrorCode.Interrupted);
    waitForControl(runtime, peer, signal);
  } catch (error) {
    discard(runtime, peer, error);
    throw error;
  }
};

export const createPeerCatchUp = (db: LoremDB): PeerCatchUp => {
  const runtime: PeerRuntime = {
    db,
    registry: createTrustedDeviceStore(db),
    retentionDays: trackRetentionDays(db),
    sessions: new Map(),
  };

  return {
    adopt: (peer) => adoptPeer(runtime, peer),
    stop: () => {
      for (const [session, lifetime] of runtime.sessions) {
        lifetime.abort();
        if (!runtime.sessions.delete(session)) continue;
        peerSessions.remove(session);
        session.close();
      }
    },
  };
};
