import type { PairingRootWrapper } from '../crypto/keyVault.types';
import { PairingError, PairingErrorCode } from './pairing.types';
import { ROOT_TRANSFER_VERSION, type RootTransferMessage } from './rootTransferMessage';

/**
 * Transfers the root secret after both devices confirm the verification code.
 * Peers advertise their key state, repeat announcements across uneven user
 * timing, and enter sync only after both sides report readiness.
 */

export type RootTransferOutcome =
  /** This device sealed its root for the peer. */
  | 'sent'
  /** This device received a root and installed it. */
  | 'received'
  /** Both devices already held one. */
  | 'not-needed';

/** A root as it travels: sealed to the peer, at the epoch it derives with. */
export interface SealedRoot {
  wrapper: PairingRootWrapper;
  epoch: number;
}

export interface RootTransferPorts {
  /** Public identifier of the held key and epoch, absent until installation. */
  heldKeyId: () => string | null;
  /** Confirm possession of the installed root for this session and direction. */
  proveKey: () => Promise<string>;
  verifyKey: (proof: string) => Promise<boolean>;
  /**
   * Whether this is the device to mint the root secret when neither holds one.
   *
   * Two devices that have never been used cannot each wait for the other, and
   * if both minted they would seal their writing under two different keys. Both
   * already learned each other's identity during the exchange, so the answer
   * needs no further round trip — and unlike the *role* rule, both devices are
   * running this protocol and will hear each other, so a device that defers is
   * deferring to one that is certainly about to act.
   */
  mintsFirst: () => boolean;
  /** Create this device's root secret, so it has one to seal and to share. */
  createRoot: () => Promise<void>;
  /** Seal this device's root for the authenticated peer, with its epoch. */
  wrapForPeer: () => Promise<SealedRoot>;
  /** Open a wrapper and install what it carries at the epoch it names. */
  acceptWrapper: (sealed: SealedRoot) => Promise<void>;
  send: (message: RootTransferMessage) => void;
  /** Diagnostics. A failed transfer never surfaces peer-supplied detail. */
  onError?: (error: unknown) => void;
  /** Injected so tests need no real clock. */
  setTimer?: (callback: () => void, millis: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

/** Often enough to cross the gap between two confirmations, rarely enough to be free. */
export const ANNOUNCE_INTERVAL_MILLIS = 500;

export interface RootTransfer {
  /** Announce what this device holds, and keep announcing until answered. */
  start: () => void;
  /** Take one decoded message from the peer. */
  receive: (message: RootTransferMessage) => Promise<void>;
  /** How this ended, once it has. */
  settled: () => Promise<RootTransferOutcome>;
  stop: () => void;
}

interface Announcer {
  start: () => void;
  /** Change what is being repeated, and say it now. */
  ready: (proof: string) => void;
  stop: () => void;
}

/** Says the same thing, again and again, until told to stop. */
const createAnnouncer = (ports: RootTransferPorts): Announcer => {
  const setTimer = ports.setTimer ?? ((callback, millis) => setTimeout(callback, millis));
  const clearTimer =
    ports.clearTimer ??
    ((handle) => {
      clearTimeout(handle as ReturnType<typeof setTimeout>);
    });
  let handle: unknown = null;
  let proof: string | null = null;

  const announce = (): void => {
    if (proof !== null) {
      ports.send({ v: ROOT_TRANSFER_VERSION, kind: 'ready', proof });
      return;
    }
    const keyId = ports.heldKeyId();
    if (keyId === null) {
      ports.send({ v: ROOT_TRANSFER_VERSION, kind: 'needs-root' });
      return;
    }
    ports.send({ v: ROOT_TRANSFER_VERSION, kind: 'holds-root', keyId });
  };

  const stop = (): void => {
    if (handle !== null) clearTimer(handle);
    handle = null;
  };

  // The send can synchronously close the channel. Arm the next timer first
  // so stop() can always cancel it, including on the initial announcement.
  const repeat = (): void => {
    handle = setTimer(repeat, ANNOUNCE_INTERVAL_MILLIS);
    announce();
  };

  return {
    start: repeat,
    ready: (tag) => {
      proof = tag;
      announce();
    },
    stop,
  };
};

interface TransferState {
  started: boolean;
  peerNeedsRoot: boolean;
  /** The peer has said it has nothing further to say about keys. */
  peerReady: string | null;
  /** What happened here, once it has; the exchange still awaits the peer. */
  outcome: RootTransferOutcome | null;
}

/** What one side of the exchange needs in order to answer a message. */
interface TransferContext {
  ports: RootTransferPorts;
  attempt: (work: (() => Promise<void>) | null, result: RootTransferOutcome) => Promise<void>;
  sealForPeer: () => Promise<void>;
  /** Mint the root secret, then hand it straight to the peer that has none. */
  mintAndSeal: () => Promise<void>;
  /** Leave the conversation, but only once both ends have finished it. */
  finishTogether: () => Promise<void>;
  /** Mutable because these facts arrive from opposite directions in time. */
  state: TransferState;
}

const takePeerReady = async (context: TransferContext, proof: string): Promise<void> => {
  const { ports, state } = context;
  // A peer can finish while this device is still installing the wrapper.
  // Verify its proof only after our own key has been installed.
  state.peerReady = proof;
  if (state.outcome === null && ports.heldKeyId() !== null && !state.peerNeedsRoot) {
    await context.attempt(null, 'not-needed');
  } else {
    await context.finishTogether();
  }
};

const refuseDifferentKey = ({ ports, state }: TransferContext, local: string): void => {
  // The first announcement can precede the other person's confirmation.
  // Let both ends identify the mismatch before the channel is closed.
  if (state.started) ports.send({ v: ROOT_TRANSFER_VERSION, kind: 'holds-root', keyId: local });
  ports.onError?.(new PairingError(PairingErrorCode.KeyConfirmationFailed));
};

const receiveMessage = async (
  context: TransferContext,
  message: RootTransferMessage,
): Promise<void> => {
  const { ports, attempt, sealForPeer, state } = context;
  if (message.kind === 'needs-root') {
    // A peer that confirmed first announced into a channel nobody was reading
    // yet. Remembering the request is what lets this device answer its repeat —
    // or answer at once, if it has since started.
    state.peerNeedsRoot = true;
    if (!state.started) return;
    if (ports.heldKeyId() === null && ports.mintsFirst()) await context.mintAndSeal();
    else if (ports.heldKeyId() !== null) await sealForPeer();
    return;
  }
  if (message.kind === 'ready') {
    await takePeerReady(context, message.proof);
    return;
  }
  if (message.kind === 'holds-root') {
    const local = ports.heldKeyId();
    if (local === null) return;
    if (local !== message.keyId) {
      refuseDifferentKey(context, local);
      return;
    }
    await attempt(null, 'not-needed');
    return;
  }
  // An unasked-for root is refused: this device's rows are sealed under the key
  // it already has, and replacing it would orphan every one of them.
  if (ports.heldKeyId() !== null) return;
  await attempt(
    () => ports.acceptWrapper({ wrapper: message.wrapper, epoch: message.epoch }),
    'received',
  );
};

/** The steps either device may take, and the one-shot guard around them. */
const createActions = (
  ports: RootTransferPorts,
  announcer: Announcer,
  state: TransferState,
  resolve: (outcome: RootTransferOutcome) => void,
) => {
  let finished = false;
  const stopped = (): boolean => finished;

  /**
   * Hand the channel on, once neither end is still listening for keys. Sync
   * follows here with a decoder of its own, and a message sent to a device still
   * reading for keys is swallowed rather than repeated.
   */
  const stop = (): void => {
    finished = true;
    announcer.stop();
  };

  const finishTogether = async (): Promise<void> => {
    const result = state.outcome;
    if (finished || result === null || state.peerReady === null) return;
    stop();
    try {
      if (!await ports.verifyKey(state.peerReady)) {
        throw new PairingError(PairingErrorCode.KeyConfirmationFailed);
      }
      resolve(result);
    } catch (error) {
      ports.onError?.(error);
    }
  };

  let busy = false;
  const attempt = async (
    work: (() => Promise<void>) | null,
    result: RootTransferOutcome,
  ): Promise<void> => {
    if (busy || stopped() || state.outcome !== null) return;
    busy = true;
    try {
      await work?.();
      const proof = await ports.proveKey();
      if (stopped()) return;
      state.outcome = result;
      announcer.ready(proof);
      await finishTogether();
    } catch (error) {
      ports.onError?.(error);
    } finally {
      busy = false;
    }
  };

  const sendRoot = async (): Promise<void> => {
    const sealed = await ports.wrapForPeer();
    if (!stopped()) ports.send({ v: ROOT_TRANSFER_VERSION, kind: 'root', ...sealed });
  };

  const sealForPeer = (): Promise<void> => attempt(sendRoot, 'sent');

  // Hold the same guard through both stages. A retry after sealing failed
  // finds the stored root and takes the send-only path.
  const mintAndSeal = (): Promise<void> =>
    attempt(async () => {
      await ports.createRoot();
      await sendRoot();
    }, 'sent');

  return { stop, attempt, sealForPeer, mintAndSeal, finishTogether };
};

export const startRootTransfer = (ports: RootTransferPorts): RootTransfer => {
  const announcer = createAnnouncer(ports);
  const state: TransferState = {
    started: false,
    peerNeedsRoot: false,
    peerReady: null,
    outcome: null,
  };
  let resolveOutcome: ((outcome: RootTransferOutcome) => void) | null = null;
  const outcome = new Promise<RootTransferOutcome>((resolve) => {
    resolveOutcome = resolve;
  });

  const actions = createActions(ports, announcer, state, (result) => {
    resolveOutcome?.(result);
  });
  const context: TransferContext = { ports, state, ...actions };

  return {
    start: () => {
      state.started = true;
      announcer.start();
      if (!state.peerNeedsRoot) return;
      if (ports.heldKeyId() !== null) void actions.sealForPeer();
      else if (ports.mintsFirst()) void actions.mintAndSeal();
    },
    receive: (message) => receiveMessage(context, message),
    settled: () => outcome,
    stop: actions.stop,
  };
};
