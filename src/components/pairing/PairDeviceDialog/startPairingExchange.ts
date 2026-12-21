import {
  PairingError,
  PairingErrorCode,
  SESSION_TTL_MILLIS,
  createPairingSession,
  encodePairingPayload,
  type PairingRole,
  type PairingSession,
} from 'writer-sync/pairing';
import type {
  PairingSignaller,
  PairingSignallerOptions,
} from '@/lib/writerSyncIntegration/createPairingSignaller';
import { failureActionFor, type PairingExchangeAction } from './pairingExchangeReducer';

/**
 * Open a signaller, start the protocol machine, and — for the initiator —
 * gather this device's offer.
 *
 * Split from the hook because the ordering matters and reads better as one
 * sequence than as an effect body: the machine starts before anything is
 * gathered, and the offer is only announced once `payload-ready` has been
 * accepted — so the view can never show a code the machine has not reached.
 *
 * The joiner stops after `start`. It has nothing to gather until it has seen an
 * offer: its connection is answered *against* the peer's description, so
 * gathering first would produce a description bound to nothing.
 */

export interface StartExchangeOptions {
  role: PairingRole;
  createSignaller: (options?: PairingSignallerOptions) => Promise<PairingSignaller>;
  /** Whether the dialog has closed since this began. */
  isDismissed: () => boolean;
  /** Hand back what must be torn down and driven later. */
  adopt: (signaller: PairingSignaller, machine: PairingSession) => void;
  dispatch: (action: PairingExchangeAction) => void;
}

type LocalOffer = Pick<StartExchangeOptions, 'isDismissed' | 'dispatch'> & StartedExchange;

const gatherOffer = async (options: LocalOffer): Promise<void> => {
  const { signaller, machine, isDismissed, dispatch } = options;
  // The scanner needs this device's identity, but can accept a peer's code
  // as soon as the session is adopted, before our own offer is available.
  dispatch({ type: 'progress', phase: 'gathering' });
  const offer = await signaller.adapter.createOffer({
    sessionId: signaller.sessionId,
    expiresAt: Date.now() + SESSION_TTL_MILLIS,
  });
  // Scanning an offer closes the initiator before opening a joiner in
  // the same dialog. Encoding can also finish after that handover.
  if (isDismissed() || signaller.closed()) return;
  const payload = await encodePairingPayload(offer);
  if (isDismissed() || signaller.closed()) return;
  machine.apply('payload-ready');
  dispatch({ type: 'offer-ready', payload, sessionId: offer.sessionId, expiresAt: offer.expiresAt });
};

const prepareOffer = async (options: LocalOffer): Promise<boolean> => {
  const { signaller, isDismissed, dispatch } = options;
  try {
    await gatherOffer(options);
    return !isDismissed() && !signaller.closed();
  } catch (error) {
    if (isDismissed() || signaller.closed()) return false;
    if (!(error instanceof PairingError && error.code === PairingErrorCode.LocalConnectivity)) {
      throw error;
    }
    // The failed offer no longer owns any transport. We still need this
    // device's identity to reject self-scans until a fresh answer takes over.
    signaller.adapter.dispose();
    signaller.session.close();
    dispatch({ type: 'progress', phase: 'scan-only' });
    return false;
  }
};

/** What was opened, for a caller that has to drive it straight away. */
export interface StartedExchange {
  signaller: PairingSignaller;
  machine: PairingSession;
}

export const startPairingExchange = async (
  options: StartExchangeOptions,
): Promise<StartedExchange | null> => {
  const { role, createSignaller, isDismissed, adopt, dispatch } = options;
  let signaller: PairingSignaller | undefined;
  try {
    signaller = await createSignaller();
    // Dismissed while opening: close what was opened rather than leaving a
    // connection behind for the garbage collector to maybe notice.
    if (isDismissed()) {
      signaller.close();
      return null;
    }
    const machine = createPairingSession(role);
    machine.apply('start');
    adopt(signaller, machine);
    if (role === 'initiator' && !await prepareOffer({ signaller, machine, isDismissed, dispatch })) return null;
    return { signaller, machine };
  } catch (error) {
    if (!isDismissed() && !signaller?.closed()) dispatch(failureActionFor(error));
    return null;
  }
};
