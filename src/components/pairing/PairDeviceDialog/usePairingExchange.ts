import { useCallback, useEffect, useReducer } from 'react';
import type { DeviceId } from 'writer-sync/core';
import { PairingError, PairingState, type PairingSession } from 'writer-sync/pairing';
import { usePeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUpContext';
import type { PeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUp';
import {
  createPairingSignaller,
  type PairingSignaller,
  type PairingSignallerOptions,
} from '@/lib/writerSyncIntegration/createPairingSignaller';
import { usePairingDiagnostics } from './usePairingDiagnostics';
import { startPairingExchange } from './startPairingExchange';
import { takeScannedPayload } from './takeScannedPayload';
import { usePairingSessionRefs, type PairingSessionRefs } from './usePairingSessionRefs';
import {
  failureActionFor,
  initialExchangeState,
  pairingExchangeReducer,
  type PairingExchangeAction,
  type PairingExchangeState,
} from './pairingExchangeReducer';

/**
 * Drives one half of a pairing exchange for as long as the dialog is open —
 * which half being something this device discovers rather than something the
 * user is asked.
 *
 * Every device offers its own code and watches for the other's. The first
 * payload to arrive settles the roles (`resolvePairingRole`), so neither person
 * has to work out which device goes first, and the case where both scanned
 * resolves without a further round trip.
 *
 * The protocol's state machine runs alongside the view state and is the
 * authority on ordering. `awaiting-confirmation` is not a nicety — the account
 * root must never be wrapped before a human has compared the codes — so the
 * machine, not this hook, is what makes "never" checkable.
 */

export interface UsePairingExchangeOptions {
  open: boolean;
  expectedDeviceId?: DeviceId;
  /** Injected in tests and stories; defaults to the real wiring. */
  createSignaller?: (options?: PairingSignallerOptions) => Promise<PairingSignaller>;
}

export interface PairingExchange extends PairingExchangeState {
  /** Take a payload read from the other device, whatever half it turns out to be. */
  submitPayload: (payload: string) => void;
  /** Record that the user has compared the codes and they match. */
  confirm: () => void;
}

/**
 * Hand a confirmed pairing's connection to the holder that outlives this dialog.
 *
 * Only ever after confirmation: before it no human has agreed the codes match,
 * and an unconfirmed peer must not be left holding an open channel. Resolves to
 * whether the session was taken, which is what tells teardown to leave it alone.
 */
const handOverSession = async (options: {
  catchUp: PeerCatchUp | null;
  opened: PairingSignaller | null;
  expectedDeviceId?: DeviceId;
  onChannelOpen: () => void;
  onPeerReady: () => void;
  onExpired: () => void;
}): Promise<boolean> => {
  const { catchUp, opened, onExpired } = options;
  const peer = opened?.adapter.parameters();
  if (catchUp === null || !opened || !peer) throw new Error('Pairing session unavailable');
  let settleTrust: (trusted: boolean, failure?: PairingError) => void = () => undefined;
  const trusted = new Promise<boolean | PairingError>((resolve) => {
    settleTrust = (saved, failure) => { resolve(failure ?? saved); };
  });
  await catchUp.adopt({
    onTrustSettled: settleTrust,
    expectedDeviceId: options.expectedDeviceId,
    session: opened.session,
    deviceId: peer.deviceId,
    // What the root secret travels on. It goes with the session because this
    // is the moment a human confirmed the codes, and the ephemeral key it is
    // sealed to belongs to this exchange and dies with it.
    secretHandover: {
      peer,
      sessionPrivateKey: opened.adapter.sessionPrivateKey(),
      deviceId: opened.deviceId,
      onChannelOpen: options.onChannelOpen,
      onPeerReady: options.onPeerReady,
      onExpired,
    },
  });
  const result = await trusted;
  if (result instanceof PairingError) throw result;
  if (!result) throw new Error('Pairing did not establish trust');
  return true;
};

/**
 * Move a pairing whose window closed to its terminal state.
 *
 * A confirmation that arrives too late leaves a machine mid-transfer and a
 * dialog showing success. The machine refuses the transition once it is already
 * terminal — cancelled by a dismissal, say — and that refusal is nothing to
 * report: the pairing had ended either way.
 */
const expirePairing = (
  machine: PairingSession,
  dispatch: (action: PairingExchangeAction) => void,
): void => {
  try {
    machine.apply('expire');
  } catch {
    return;
  }
  dispatch({ type: 'failed', reason: 'expired' });
};

/** A suspended Safari tab can resume before its delayed timeout fires. */
const usePairingExpiry = (
  { expiresAt, phase }: PairingExchangeState,
  { session, signaller }: PairingSessionRefs,
  dispatch: (action: PairingExchangeAction) => void,
): void => {
  useEffect(() => {
    const machine = session.current;
    const opened = signaller.current;
    if (expiresAt === null || !machine || !opened) return;

    const expected = phase === 'awaiting-peer' ? PairingState.AwaitingPeer : PairingState.AwaitingConfirmation;
    let timer: number | undefined;
    const check = () => {
      window.clearTimeout(timer);
      // A scan can replace the offer, or a confirmation can hand the
      // connection to sync, before React has cleaned up this effect.
      if (opened.closed() || session.current !== machine || machine.state() !== expected) return;
      const remaining = expiresAt - Date.now();
      if (remaining > 0) {
        timer = window.setTimeout(check, remaining);
        return;
      }
      opened.close();
      expirePairing(machine, dispatch);
    };
    check();
    document.addEventListener('visibilitychange', check);
    window.addEventListener('pageshow', check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('pageshow', check);
    };
  }, [expiresAt, phase, session, signaller, dispatch]);
};

/**
 * Take the user's word that the digits match, and hand the connection on.
 *
 * The machine is the gate, not the caller: it refuses `confirmed` from any
 * state but `awaiting-confirmation`, so a stray call cannot skip ahead.
 *
 * "Devices paired" is dispatched only once adoption has recorded the peer:
 * adoption can refuse — a known device presenting a different identity key —
 * and a dialog that had already declared success would be lying about the one
 * thing it exists to establish. Resolves to whether the session was taken,
 * which is what tells teardown to leave it alone.
 */
const confirmPairing = async (options: {
  expectedDeviceId?: DeviceId;
  expiresAt: number | null;
  machine: PairingSession | null;
  signaller: PairingSignaller | null;
  catchUp: PeerCatchUp | null;
  dispatch: (action: PairingExchangeAction) => void;
}): Promise<boolean> => {
  const { machine, signaller, catchUp, dispatch } = options;
  if (machine?.state() !== PairingState.AwaitingConfirmation) return false;
  if (options.expiresAt !== null && Date.now() >= options.expiresAt) {
    expirePairing(machine, dispatch);
    return false;
  }
  machine.apply('confirmed');
  dispatch({ type: 'progress', phase: 'connecting' });
  try {
    const taken = await handOverSession({
      catchUp,
      opened: signaller,
      expectedDeviceId: options.expectedDeviceId,
      onChannelOpen: () => { dispatch({ type: 'progress', phase: 'waiting' }); },
      onPeerReady: () => { dispatch({ type: 'progress', phase: 'verifying' }); },
      onExpired: () => {
        expirePairing(machine, dispatch);
      },
    });
    machine.apply('keys-transferred');
    signaller?.adapter.dispose();
    dispatch({ type: 'confirmed' });
    return taken;
  } catch (error) {
    if (machine.state() !== PairingState.Expired) dispatch(failureActionFor(error));
    return false;
  }
};

export const usePairingExchange = ({
  open,
  expectedDeviceId,
  createSignaller = createPairingSignaller,
}: UsePairingExchangeOptions): PairingExchange => {
  const [state, dispatch] = useReducer(pairingExchangeReducer, initialExchangeState);
  usePairingDiagnostics(state);
  const catchUp = usePeerCatchUp();
  const live = usePairingSessionRefs(open);
  usePairingExpiry(state, live, dispatch);
  const { signaller, session, isDismissed, adopt, markHandedOver } = live;

  useEffect(() => {
    if (!open) return;
    let active = true;
    void startPairingExchange({
      role: 'initiator',
      createSignaller,
      dispatch,
      isDismissed: () => !active || isDismissed(),
      adopt,
    });
    return () => { active = false; };
  }, [open, createSignaller, isDismissed, adopt]);

  useEffect(() => {
    if (state.phase === 'failed') signaller.current?.close();
  }, [state.phase, signaller]);

  const submitPayload = useCallback(
    (payload: string): void => {
      const opened = signaller.current;
      const machine = session.current;
      if (opened === null || machine === null) return;
      void takeScannedPayload({
        payload,
        signaller: opened,
        machine,
        createSignaller,
        isDismissed,
        adopt,
        dispatch,
      });
    },
    [createSignaller, isDismissed, adopt, signaller, session],
  );

  const confirm = useCallback((): void => {
    const machine = session.current;
    void confirmPairing({
      machine,
      expiresAt: state.expiresAt,
      expectedDeviceId,
      signaller: signaller.current,
      catchUp,
      dispatch: (action) => {
        if (session.current === machine) dispatch(action);
      },
    }).then((taken) => {
      if (session.current === machine) markHandedOver(taken);
    });
  }, [catchUp, expectedDeviceId, markHandedOver, signaller, session, state.expiresAt]);

  return { ...state, submitPayload, confirm };
};
