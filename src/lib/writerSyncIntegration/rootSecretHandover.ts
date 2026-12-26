import {
  PairingError,
  PairingErrorCode,
  decodeRootTransferMessage,
  encodeRootTransferMessage,
  startRootTransfer,
  type AuthenticatedPeerParameters,
  type RootTransferPorts,
} from 'writer-sync/pairing';
import type { DataChannelLike } from 'writer-sync/providers/webrtc';
import { fromBase64, toBase64 } from 'writer-sync/crypto';
import type { DeviceId } from 'writer-sync/core';
import { keyIdOf } from '@/lib/cloud/crypto/envelope';
import { appLogger } from '@/lib/appLogger';
import { deviceKeyVault, unwrapPairingRoot } from '@/lib/cloud/crypto/deviceKeyVault';
import { deriveKeyRing, generateRootSecret } from '@/lib/cloud/crypto/keys';
import { sealExistingRows } from '@/lib/cloud/setup';
import { deviceKeyProvider, saveDeviceKeyRing } from '@/lib/cloud/crypto/keyStore';
import { currentPrincipal } from './writerEntityMetadata';

/**
 * Connects the provider-neutral root-transfer protocol to Writer's vault,
 * principal and key ring. Pairing and passphrase unlock converge on the same key
 * path.
 */

/**
 * The rotation epoch a device with no escrow derives at. It matches cloud
 * setup's own default, so a pair that later signs in agrees with the cloud
 * account rather than deriving a second, incompatible key.
 */
const DEFAULT_EPOCH = 1;

export interface RootSecretHandoverOptions {
  /** What the pairing proved: the peer's ephemeral key and the transcript. */
  peer: AuthenticatedPeerParameters;
  /** This session's ephemeral private key, which the peer sealed to. */
  sessionPrivateKey: CryptoKey | null;
  /** This device's own identity, for deciding who mints the root secret. */
  deviceId: DeviceId;
  /** This device's wall clock, injectable so expiry can be tested exactly. */
  now?: () => number;
  onError?: (error: unknown) => void;
}

/** Stores a root, derives its key ring and seals rows written before key setup. */
const adoptRoot = async (root: Uint8Array, epoch: number): Promise<void> => {
  try {
    await deviceKeyVault.storeRootSecret(root, await currentPrincipal());
    await saveDeviceKeyRing({ accountId: null, pairingOnly: true, ring: await deriveKeyRing(root, epoch) });
  } finally {
    // The root exists in this process for as long as it takes to store and
    // derive, and no longer.
    root.fill(0);
  }
  await sealExistingRows();
};

/**
 * The epoch this device's ring is at. A device holding a ring seals at the epoch
 * it actually derives with; one with a stored root but no cached ring has never
 * had a rotation applied, so the default is what its root was derived at.
 */
const currentEpoch = (): number => deviceKeyProvider.current()?.epoch ?? DEFAULT_EPOCH;

/** A channel delivers whatever the browser gave it; only bytes are a message. */
const asBytes = (data: unknown): Uint8Array => {
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  if (typeof data === 'string') return new TextEncoder().encode(data);
  throw new TypeError('root secret transfer: a message carried no bytes');
};

const confirmationPorts = (
  options: RootSecretHandoverOptions,
  requireLiveSession: () => void,
): Pick<RootTransferPorts, 'proveKey' | 'verifyKey'> => {
  // The signer goes first, so a peer cannot reflect our own proof back to us.
  const confirmation = (sender: DeviceId, recipient: DeviceId) => {
    requireLiveSession();
    const ring = deviceKeyProvider.current();
    if (!ring) throw new Error('Cannot confirm a missing encryption key');
    const data = new TextEncoder().encode(JSON.stringify([
      sender, recipient, ring.epoch, toBase64(options.peer.transcript),
    ]));
    return { key: ring.confirmationKey, data };
  };

  return {
    proveKey: async () => {
      const { key, data } = confirmation(options.deviceId, options.peer.deviceId);
      return toBase64(new Uint8Array(await crypto.subtle.sign('HMAC', key, data)));
    },
    verifyKey: async (proof) => {
      const { key, data } = confirmation(options.peer.deviceId, options.deviceId);
      const valid = await crypto.subtle.verify('HMAC', key, new Uint8Array(fromBase64(proof)), data);
      requireLiveSession();
      return valid && deviceKeyProvider.current()?.confirmationKey === key;
    },
  };
};

export const rootSecretHandoverPorts = (
  options: RootSecretHandoverOptions,
): Omit<RootTransferPorts, 'send'> => {
  const now = options.now ?? (() => Date.now());
  // Held here rather than read from the options, so expiry can let go of it.
  let sessionPrivateKey = options.sessionPrivateKey;

  /** Enforces the original pairing expiry immediately before root transfer. */
  const requireLiveSession = (): void => {
    if (now() < options.peer.expiresAt) return;
    sessionPrivateKey = null;
    throw new PairingError(
      PairingErrorCode.Expired,
      'the pairing session expired before the root secret moved',
    );
  };

  return {
    ...confirmationPorts(options, requireLiveSession),
    // Read through the resolver rather than the vault: what matters is whether
    // this device can actually seal a row right now, not whether bytes are stored.
    heldKeyId: () => {
      const ring = deviceKeyProvider.current();
      return ring ? String(ring.epoch) + ':' + keyIdOf(ring) : null;
    },

    wrapForPeer: async () => {
      requireLiveSession();
      return {
        wrapper: await deviceKeyVault.wrapRootSecretForPairing({
          peerEphemeralPublicJwk: options.peer.peerEphemeralPublicJwk,
          principalId: await currentPrincipal(),
          transcript: options.peer.transcript,
        }),
        epoch: currentEpoch(),
      };
    },

    // Both devices are new: one of them has to mint the root secret, and the ids
    // they exchanged decide which without another round trip. Both are running
    // this protocol and hear each other, so the one that defers is deferring to a
    // device that is certainly about to act.
    mintsFirst: () => String(options.deviceId) > String(options.peer.deviceId),

    createRoot: () => {
      requireLiveSession();
      return adoptRoot(generateRootSecret(), DEFAULT_EPOCH);
    },

    acceptWrapper: async ({ wrapper, epoch }) => {
      requireLiveSession();
      if (sessionPrivateKey === null) {
        throw new Error('root secret transfer: this session minted no ephemeral key');
      }
      // Opening it is the check. The key and the AAD are both bound to the
      // transcript, so a wrapper from another session, another peer, or an
      // exchange that differed by a byte simply fails to decrypt.
      await adoptRoot(
        await unwrapPairingRoot(wrapper, sessionPrivateKey, options.peer.transcript),
        epoch,
      );
    },

    onError: options.onError,
  };
};

/** What a fresh pairing leaves behind for the root to travel on. */
export interface SecretHandoverSession {
  peer: AuthenticatedPeerParameters;
  /** This session's ephemeral private key, which the peer sealed to. */
  sessionPrivateKey: CryptoKey | null;
  /** This device's own identity, for deciding who mints the root secret. */
  deviceId: DeviceId;
  /**
   * The pairing ran past its deadline before the root could move.
   *
   * Told to whoever owns the exchange, because expiry is terminal there and
   * not here: the adapter's ephemeral key has to be let go, and the person
   * watching has to be told the pairing did not finish rather than left
   * looking at a success that transferred nothing.
   */
  onExpired?: () => void;
  onChannelOpen?: () => void;
  onPeerReady?: () => void;
  reconnecting?: boolean;
}

/** The transfer budget starts with the first valid message from the other device. */
export const TRANSFER_DEADLINE_MILLIS = 10_000;

/** Distinguishes completed transfer from every terminal interruption. */
export type RootHandoverOutcome =
  | { status: 'completed' }
  | { status: 'expired' }
  | { status: 'timed-out' }
  | { status: 'cancelled' }
  | { status: 'failed'; error: unknown };

export interface RunRootSecretHandoverOptions {
  channel: DataChannelLike;
  session: SecretHandoverSession;
  /** This device's wall clock, injectable so expiry can be tested exactly. */
  now?: () => number;
  /** The key conversation succeeded. The only route to durable trust. */
  onCompleted: () => void;
  /** It ended any other way: write nothing, start nothing, close the pairing. */
  onAborted: (outcome: RootHandoverOutcome) => void;
}

export interface RunningRootSecretHandover {
  /** Teardown, reported to `onAborted` as `cancelled`. */
  stop: () => void;
}

/** What a transfer error means for the conversation as a whole. */
const outcomeFor = (error: unknown): RootHandoverOutcome =>
  error instanceof PairingError && error.code === PairingErrorCode.Expired
    ? { status: 'expired' }
    : { status: 'failed', error };

/** A channel can become unwritable before the browser delivers its close event. */
const sendOnChannel = (channel: DataChannelLike, onClose: () => void): RootTransferPorts['send'] =>
  (message) => {
    const bytes = encodeRootTransferMessage(message);
    try {
      channel.send(bytes.buffer as ArrayBuffer);
    } catch {
      onClose();
    }
  };

/** Waiting for a person and waiting for a transfer have different deadlines. */
const handoverClock = (
  options: RunRootSecretHandoverOptions,
  settle: (outcome: RootHandoverOutcome) => void,
) => {
  const { session, now = Date.now } = options;
  const expiresAt = session.peer.expiresAt;
  let deadline = expiresAt;
  let started = false;
  const timeout = (): void => {
    settle({ status: now() >= expiresAt ? 'expired' : 'timed-out' });
  };
  let timer = setTimeout(timeout, Math.max(0, expiresAt - now()));
  return {
    stop: () => { clearTimeout(timer); },
    live: (): boolean => {
      if (now() < deadline) return true;
      timeout();
      return false;
    },
    begin: () => {
      if (started) return;
      started = true;
      session.onPeerReady?.();
      deadline = Math.min(expiresAt, now() + TRANSFER_DEADLINE_MILLIS);
      clearTimeout(timer);
      timer = setTimeout(timeout, Math.max(0, deadline - now()));
    },
  };
};

const startTransfer = (
  options: RunRootSecretHandoverOptions,
  settle: (outcome: RootHandoverOutcome) => void,
  onClose: () => void,
) => startRootTransfer({
  ...rootSecretHandoverPorts({
    ...options.session,
    now: options.now,
    onError: (error) => {
      appLogger.warn('root secret transfer failed', {
        code: error instanceof PairingError ? error.code : 'unknown',
      });
      settle(outcomeFor(error));
    },
  }),
  send: sendOnChannel(options.channel, onClose),
});

/** Runs root transfer on a channel view, detaches listeners and reports one outcome. */
export const runRootSecretHandover = (
  options: RunRootSecretHandoverOptions,
): RunningRootSecretHandover => {
  const { channel, session } = options;
  let done = false;
  const settle = (outcome: RootHandoverOutcome): void => {
    if (done) return;
    done = true;
    clock.stop();
    transfer.stop();
    channel.removeEventListener('message', onMessage);
    channel.removeEventListener('close', onClose);
    channel.removeEventListener('error', onClose);
    if (outcome.status === 'completed') {
      options.onCompleted();
      return;
    }
    if (outcome.status === 'expired') session.onExpired?.();
    options.onAborted(outcome);
  };
  const onClose = (): void => {
    settle({ status: 'failed', error: new PairingError(PairingErrorCode.Interrupted) });
  };
  const clock = handoverClock(options, settle);
  const transfer = startTransfer(options, settle, onClose);
  const onMessage = (event: MessageEvent<unknown>): void => {
    if (done || !clock.live()) return;
    try {
      const message = decodeRootTransferMessage(asBytes(event.data));
      if (session.reconnecting && (message.kind === 'needs-root' || message.kind === 'root')) {
        settle({ status: 'failed', error: new PairingError(PairingErrorCode.ReconnectMismatch) });
        return;
      }
      clock.begin();
      void transfer.receive(message).catch((error: unknown) => { settle(outcomeFor(error)); });
    } catch {
      appLogger.warn('refused a message during root secret transfer', { reason: 'invalid-message' });
    }
  };

  channel.addEventListener('close', onClose);
  channel.addEventListener('error', onClose);
  channel.addEventListener('message', onMessage);
  if (clock.live()) transfer.start();
  void transfer.settled().then(() => {
    if (!done && clock.live()) settle({ status: 'completed' });
  });
  return { stop: () => { settle({ status: 'cancelled' }); } };
};
