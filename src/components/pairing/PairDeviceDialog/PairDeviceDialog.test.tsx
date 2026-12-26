import { describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/test-utils';
import { appLogger } from '@/lib/appLogger';
import { asDeviceId } from 'writer-sync/core';
import {
  PairingError,
  PairingErrorCode,
  encodePairingPayload,
  splitIntoQrParts,
  type AuthenticatedPeerParameters,
  type PairingAnswer,
  type PairingOffer,
} from 'writer-sync/pairing';
import type { PairingSignaller } from '@/lib/writerSyncIntegration/createPairingSignaller';
import type { AdoptedPeer, PeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUp';
import { PeerCatchUpContext } from '@/lib/writerSyncIntegration/peerCatchUpContext';
import { initialExchangeState, pairingExchangeReducer, type PairingExchangeAction } from './pairingExchangeReducer';
import { startPairingExchange } from './startPairingExchange';
import { answerScannedOffer, takeScannedPayload } from './takeScannedPayload';
import { PairDeviceDialog } from './PairDeviceDialog';

/**
 * Pairing as the user meets it: no question about which device goes first.
 *
 * Both devices offer a code, and reading one is what settles the roles — so
 * these exercise the flow by what arrives. A reply means this device was the one
 * read; an offer means it is the one reading; its own code means the camera was
 * pointed at the wrong screen.
 */

const SESSION = 'c2Vzc2lvbi1pZC0xMjM0';
const JWK = { kty: 'EC', crv: 'P-256', x: 'x'.repeat(43), y: 'y'.repeat(43) };
const CODE = '048213';

const LOCAL_DEVICE = 'bG9jYWwtZGV2aWNlLTAw';
const PEER_DEVICE = 'ZGV2aWNlLWlkLTAwMDA';

const offer = (deviceId = PEER_DEVICE): PairingOffer => ({
  v: 1,
  sessionId: SESSION,
  kind: 'offer',
  deviceId,
  identityJwk: JWK,
  ephemeralJwk: JWK,
  sdp: 'v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\na=candidate:offer\r\n',
  nonce: 'bm9uY2UtMDAwMDAwMDA',
  expiresAt: Date.now() + 120_000,
  signature: 'c2lnbmF0dXJl',
});

const answer = (): PairingAnswer => ({
  ...offer('cGVlci1kZXZpY2UtaWQwMA'),
  kind: 'answer',
  offerHash: 'b2ZmZXItaGFzaC0wMDAwMDAwMDAwMDAwMDAwMDAwMDAwMA',
});

const peerParameters = (): AuthenticatedPeerParameters => ({
  deviceId: asDeviceId('cGVlci1kZXZpY2UtaWQwMA'),
  publicIdentityJwk: JWK,
  peerEphemeralPublicJwk: JWK,
  transcript: new Uint8Array([1, 2, 3]),
  verificationCode: CODE,
  expiresAt: Date.now() + 300_000,
});

interface SignallerScript {
  onAcceptAnswer?: () => Promise<AuthenticatedPeerParameters>;
  onAcceptOffer?: () => Promise<PairingAnswer>;
}

/** A peer session that never opens a channel; nothing here drives sync. */
const idlePeerSession = () => ({
  channel: () => null,
  onChannel: () => () => undefined,
  openChannel: () => new Promise<never>(() => undefined),
  onAnyChannel: () => () => undefined,
  createOffer: () => Promise.resolve(''),
  acceptOffer: () => Promise.resolve(''),
  acceptAnswer: () => Promise.resolve(),
  linkState: () => 'connecting' as const,
  onLinkStateChange: () => () => undefined,
  close: () => undefined,
});

const readySignaller = (script: SignallerScript = {}): PairingSignaller => {
  let closed = false;
  let answered = false;
  return {
    sessionId: SESSION,
    deviceId: asDeviceId(LOCAL_DEVICE),
    session: idlePeerSession(),
    adapter: {
      createOffer: () => Promise.resolve(offer()),
      acceptOffer: async () => {
        const minted = await (script.onAcceptOffer ?? (() => Promise.resolve(answer())))();
        answered = true;
        return minted;
      },
      acceptAnswer: async () => {
        const parameters = await (script.onAcceptAnswer ?? (() => Promise.resolve(peerParameters())))();
        answered = true;
        return parameters;
      },
      parameters: () => (answered ? peerParameters() : null),
      sessionPrivateKey: () => null,
    dispose: () => undefined,
    },
    close: () => {
      closed = true;
    },
    closed: () => closed,
  };
};

const successfulCatchUp: PeerCatchUp = {
  adopt: async ({ onTrustSettled }) => { onTrustSettled?.(true); },
  stop: () => undefined,
};

const renderDialog = (signaller: PairingSignaller = readySignaller()) =>
  renderWithProviders(
    <PeerCatchUpContext.Provider value={successfulCatchUp}>
    <PairDeviceDialog
      open
      onOpenChange={vi.fn()}
      createSignaller={() => Promise.resolve(signaller)}
    />
    </PeerCatchUpContext.Provider>,
  );

/** The dialog with somewhere to hand a confirmed session — the adoption seam. */
const renderDialogWithCatchUp = (catchUp: PeerCatchUp, expectedDeviceId?: AdoptedPeer['deviceId']) =>
  renderWithProviders(
    <PeerCatchUpContext.Provider value={catchUp}>
      <PairDeviceDialog
        open
        expectedDeviceId={expectedDeviceId}
        onOpenChange={vi.fn()}
        createSignaller={() => Promise.resolve(readySignaller())}
      />
    </PeerCatchUpContext.Provider>,
  );

/** This device's own code, once the user has chosen to show it. */
const ownCode = () => screen.findByRole('img', { name: 'Pairing code from this device' });

/** Choose "show" on the start screen and wait for the code it reveals. */
const showOwnCode = async (): Promise<HTMLElement> => {
  const user = userEvent.setup();
  await user.click(await screen.findByTestId('pairing-start-show'));
  return ownCode();
};

/**
 * Hand the dialog a peer payload the way a user without a camera would. The
 * scanner is reached from the start screen by default; a device already
 * showing its code goes via its own "scan the reply" action instead.
 */
const pastePayload = async (
  payload: PairingOffer | PairingAnswer,
  from: 'start' | 'showing' = 'showing',
): Promise<void> => {
  const user = userEvent.setup();
  await user.click(
    screen.getByTestId(from === 'start' ? 'pairing-start-scan' : 'pairing-scan-start'),
  );
  const encoded = await encodePairingPayload(payload);
  const [symbol] = splitIntoQrParts({ sessionId: SESSION, text: encoded });
  await user.click(screen.getByLabelText('Or paste the code text'));
  await user.paste(symbol);
  await user.click(screen.getByRole('button', { name: 'Use this code' }));
};

/**
 * Take the reply out from behind its reveal. The step lands under the press that
 * finished the scan, so it holds the code back until it is asked for — the
 * reading device's own screens are the ones a reflex press can cost an exchange.
 */
const revealReply = async (): Promise<HTMLElement> => {
  const user = userEvent.setup();
  await user.click(await screen.findByTestId('pairing-reply-reveal'));
  return screen.findByRole('img', { name: 'Reply code from this device' });
};

describe('PairDeviceDialog', () => {
  it('opens on the start choice, gathering underneath but showing no code', async () => {
    const createSignaller = vi.fn(() => Promise.resolve(readySignaller()));
    renderWithProviders(
      <PairDeviceDialog open onOpenChange={vi.fn()} createSignaller={createSignaller} />,
    );

    expect(await screen.findByTestId('pairing-start-step')).toBeInTheDocument();
    // The choice is presentational: the exchange gathers from the moment the
    // dialog opens, so the code is ready the instant "show" is chosen.
    expect(createSignaller).toHaveBeenCalled();
    // Neither protocol surface exists yet — no code, no pager, no scanner.
    expect(
      screen.queryByRole('img', { name: 'Pairing code from this device' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId('pairing-code-scanner')).not.toBeInTheDocument();
  });

  it('reveals the code when the user chooses to show one', async () => {
    renderDialog();

    expect(await showOwnCode()).toBeInTheDocument();
  });

  it('retires a displayed offer on resume and closes its transport before retrying', async () => {
    const signaller = readySignaller();
    renderDialog(signaller);
    await showOwnCode();
    const now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockReturnValue(now + 121_000);
    try {
      act(() => { window.dispatchEvent(new Event('pageshow')); });
      expect(screen.getByTestId('pair-device-expired')).toHaveAttribute('role', 'alert');
      expect(screen.queryByTestId('pairing-code-display')).toBeNull();
      expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus();
      expect(signaller.closed()).toBe(true);
    } finally {
      clock.mockRestore();
    }
  });

  it('uses the negotiated deadline even when the answering device had a fresher code', async () => {
    const user = userEvent.setup();
    const peer = { ...peerParameters(), expiresAt: Date.now() + 45_000 };
    const answering = readySignaller();
    answering.adapter.parameters = () => peer;
    const createSignaller = vi.fn<() => Promise<PairingSignaller>>()
      .mockResolvedValueOnce(readySignaller()).mockResolvedValue(answering);
    renderWithProviders(<PairDeviceDialog open onOpenChange={vi.fn()} createSignaller={createSignaller} />);
    await showOwnCode();
    await pastePayload(offer());
    await revealReply();
    const timer = screen.getByRole('timer');
    expect(timer).toHaveTextContent(/Expires in 0:4\d/);
    await user.click(screen.getByTestId('pairing-reply-shown'));
    const clock = vi.spyOn(Date, 'now').mockReturnValue(peer.expiresAt);
    try {
      act(() => { document.dispatchEvent(new Event('visibilitychange')); });
      expect(screen.queryByTestId('pairing-verification-code')).toBeNull();
      expect(screen.getByTestId('pair-device-expired')).toBeVisible();
      expect(answering.closed()).toBe(true);
    } finally {
      clock.mockRestore();
    }
  });

  it('shows progress while the device gathers', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PairDeviceDialog
        open
        onOpenChange={vi.fn()}
        createSignaller={() => new Promise(() => undefined)}
      />,
    );

    await user.click(await screen.findByTestId('pairing-start-show'));

    expect(screen.getByTestId('pair-device-gathering')).toBeInTheDocument();
  });

  it('keeps the scanner behind an action rather than beside the code', async () => {
    const user = userEvent.setup();
    renderDialog();
    await showOwnCode();

    // Two ways in at once is the confusion this flow exists to remove: with a
    // code and a camera side by side, neither device looks like the one that
    // should be scanning.
    expect(screen.queryByTestId('pairing-code-scanner')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('pairing-scan-start'));

    expect(screen.getByTestId('pairing-code-scanner')).toBeInTheDocument();
    expect(
      screen.queryByRole('img', { name: 'Pairing code from this device' }),
    ).not.toBeInTheDocument();
  });

  it('returns to the code from the scanner', async () => {
    const user = userEvent.setup();
    renderDialog();
    await showOwnCode();
    await user.click(screen.getByTestId('pairing-scan-start'));

    await user.click(screen.getByTestId('pairing-show-code'));

    expect(await ownCode()).toBeInTheDocument();
  });

  it('reports a failure without putting the underlying reason on screen', async () => {
    renderWithProviders(
      <PairDeviceDialog
        open
        onOpenChange={vi.fn()}
        createSignaller={() => Promise.reject(new Error('ICE gathering stalled'))}
      />,
    );

    const banner = await screen.findByTestId('pair-device-failed');
    expect(banner).toBeInTheDocument();
    expect(banner).not.toHaveTextContent('ICE gathering stalled');
  });

  it('restarts local failures with fresh offers and logs only fixed diagnostics', async () => {
    const info = vi.spyOn(appLogger, 'info').mockImplementation(() => undefined);
    const createSignaller = vi.fn(async () => readySignaller())
      .mockRejectedValueOnce(new PairingError(PairingErrorCode.LocalConnectivity, 'PRIVATE'));
    const user = userEvent.setup();
    try {
      renderWithProviders(<PairDeviceDialog open onOpenChange={vi.fn()} createSignaller={createSignaller} />);
      const banner = await screen.findByTestId('pair-device-connectivity');
      expect(banner).toBeVisible();
      expect(banner).toHaveTextContent('scan the first code');
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      await showOwnCode();
      expect(createSignaller).toHaveBeenCalledTimes(2);
      expect(info).toHaveBeenCalledWith('device pairing', {
        stage: 'failed', elapsedMs: expect.any(Number) as unknown, platform: 'other',
        failure: 'local-connectivity',
      });
      const diagnostics = JSON.stringify(info.mock.calls);
      expect(diagnostics).not.toContain('PRIVATE');
      expect(diagnostics).not.toContain(SESSION);
      expect(diagnostics).not.toContain(LOCAL_DEVICE);
    } finally {
      info.mockRestore();
    }
  });

  it.each([
    ['iPhone OS 18_5 like Mac OS X', 'iOS 18'],
    ['Macintosh; Intel Mac OS X 14_1', 'macOS 14'],
  ])('reports only a major version for %s', async (agent, version) => {
    const info = vi.spyOn(appLogger, 'info').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(agent + ' PRIVATE');
    renderDialog();
    await showOwnCode();
    expect(info.mock.calls).toContainEqual(['device pairing', expect.objectContaining({ platform: version })]);
    expect(JSON.stringify(info.mock.calls)).not.toContain('PRIVATE');
  });

  it('names an expired code, since its fix is a fresh one', async () => {
    // The paste path through a photo app — photograph, gallery, copy, switch
    // apps, paste — routinely outlives the code it carries.
    renderDialog(
      readySignaller({
        onAcceptAnswer: () =>
          Promise.reject(new PairingError(PairingErrorCode.Expired, 'payload has expired')),
      }),
    );
    await showOwnCode();

    await pastePayload(answer());

    const banner = await screen.findByTestId('pair-device-expired');
    expect(banner).toHaveTextContent('expired');
    expect(screen.queryByTestId('pair-device-failed')).not.toBeInTheDocument();
  });

  it('names a code too large to encode, since retrying cannot shrink it', async () => {
    const signaller = readySignaller();
    signaller.adapter.createOffer = () =>
      Promise.reject(
        new PairingError(PairingErrorCode.OversizedPayload, 'payload needs 9 symbols'),
      );
    renderDialog(signaller);

    const banner = await screen.findByTestId('pair-device-too-large');
    expect(banner).toHaveTextContent('too large');
    // Named is not detailed: the developer-facing reason stays off screen.
    expect(banner).not.toHaveTextContent('9 symbols');
    expect(screen.queryByTestId('pair-device-failed')).not.toBeInTheDocument();
  });

  it('names the dialog and describes what to do', () => {
    renderWithProviders(
      <PairDeviceDialog
        open
        onOpenChange={vi.fn()}
        createSignaller={() => new Promise(() => undefined)}
      />,
    );

    expect(screen.getByRole('dialog', { name: 'Pair another device' })).toBeInTheDocument();
  });

  it('gathers nothing while closed', () => {
    const createSignaller = vi.fn(() => Promise.resolve(readySignaller()));

    renderWithProviders(
      <PairDeviceDialog open={false} onOpenChange={vi.fn()} createSignaller={createSignaller} />,
    );

    expect(createSignaller).not.toHaveBeenCalled();
  });

  it('closes the connection when the dialog is dismissed', async () => {
    const signaller = readySignaller();
    const { rerender } = renderDialog(signaller);
    await showOwnCode();

    rerender(
      <PairDeviceDialog
        open={false}
        onOpenChange={vi.fn()}
        createSignaller={() => Promise.resolve(signaller)}
      />,
    );

    await waitFor(() => {
      expect(signaller.closed()).toBe(true);
    });
  });
});

describe('PairDeviceDialog, once its code has been read', () => {
  it('shows the verification code when a reply arrives', async () => {
    renderDialog();
    await showOwnCode();

    await pastePayload(answer());

    expect(await screen.findByTestId('pairing-verification-code')).toHaveTextContent(CODE);
  });

  it('does not complete pairing on authentication alone', async () => {
    renderDialog();
    await showOwnCode();

    await pastePayload(answer());
    await screen.findByTestId('pairing-verification-code');

    expect(screen.queryByTestId('pair-device-complete')).not.toBeInTheDocument();
  });

  it('completes only after the user confirms the codes match', async () => {
    const user = userEvent.setup();
    renderDialog();
    await showOwnCode();
    await pastePayload(answer());
    await screen.findByTestId('pairing-verification-code');

    await user.click(screen.getByTestId('pairing-verification-confirm'));

    expect(await screen.findByTestId('pair-device-complete')).toBeInTheDocument();
  });

  it('keeps the digits visible while waiting, then shows verification until trust is saved', async () => {
    const adopted: AdoptedPeer[] = [];
    const user = userEvent.setup();
    renderDialogWithCatchUp({
      adopt: async (peer) => { adopted.push(peer); },
      stop: () => undefined,
    }, asDeviceId('selected'));
    await showOwnCode();
    await pastePayload(answer());
    await user.click(await screen.findByTestId('pairing-verification-confirm'));
    expect(adopted[0].expectedDeviceId).toBe('selected');
    expect(screen.getByTestId('pair-device-connecting')).toHaveAttribute('role', 'status');
    act(() => { adopted[0].secretHandover?.onChannelOpen?.(); });
    expect(screen.getByTestId('pair-device-waiting')).toHaveAttribute('role', 'status');
    expect(screen.getByTestId('pairing-verification-code')).toBeVisible();
    expect(screen.queryByTestId('pairing-verification-confirm')).toBeNull();
    act(() => { adopted[0].secretHandover?.onPeerReady?.(); });
    expect(screen.getByTestId('pair-device-verifying')).toBeVisible();
    expect(screen.queryByTestId('pair-device-complete')).toBeNull();
    adopted[0].onTrustSettled?.(true);
    expect(await screen.findByTestId('pair-device-complete')).toBeVisible();
  });

  it('keeps the original expiry visible even if the transfer also reports failure', async () => {
    const user = userEvent.setup();
    renderDialogWithCatchUp({
      adopt: async ({ secretHandover, onTrustSettled }) => {
        secretHandover?.onExpired?.();
        secretHandover?.onExpired?.();
        onTrustSettled?.(false);
      },
      stop: () => undefined,
    });
    await showOwnCode();
    await pastePayload(answer());
    await user.click(await screen.findByTestId('pairing-verification-confirm'));
    expect(await screen.findByTestId('pair-device-expired')).toBeVisible();
    expect(screen.queryByTestId('pair-device-complete')).toBeNull();
  });

  it('ignores late trust results when a user cancels during verification', async () => {
    const user = userEvent.setup();
    const adopted: AdoptedPeer[] = [];
    const dialog = renderDialogWithCatchUp({
      adopt: async (peer) => { adopted.push(peer); },
      stop: () => undefined,
    });
    await showOwnCode();
    await pastePayload(answer());
    await user.click(await screen.findByTestId('pairing-verification-confirm'));
    await user.click(screen.getByRole('button', { name: 'Cancel pairing' }));
    dialog.unmount();
    await act(async () => { adopted[0].onTrustSettled?.(false); });
    expect(screen.queryByTestId('pair-device-complete')).toBeNull();
  });

  it('reports a failure to authenticate rather than showing a code', async () => {
    renderDialog(readySignaller({ onAcceptAnswer: () => Promise.reject(new Error('bad sig')) }));
    await showOwnCode();

    await pastePayload(answer());

    expect(await screen.findByTestId('pair-device-failed')).toBeInTheDocument();
    expect(screen.queryByTestId('pairing-verification-code')).not.toBeInTheDocument();
  });

  it.each([
    { error: undefined, banner: 'pair-device-failed' },
    { error: new PairingError(PairingErrorCode.LocalConnectivity), banner: 'pair-device-connectivity' },
    { error: new PairingError(PairingErrorCode.Interrupted), banner: 'pair-device-interrupted' },
    { error: new PairingError(PairingErrorCode.ReconnectMismatch), banner: 'pair-device-reconnect-mismatch' },
    { error: new PairingError(PairingErrorCode.KeyConfirmationFailed), banner: 'pair-device-key-conflict' },
  ])('waits for trust and reports $banner on failure', async ({ error, banner }) => {
    const user = userEvent.setup();
    const results: ((trusted: boolean, error?: PairingError) => void)[] = [];
    renderDialogWithCatchUp({
      adopt: async ({ onTrustSettled }) => {
        if (onTrustSettled) results.push(onTrustSettled);
      },
      stop: () => undefined,
    });
    await screen.findByTestId('pairing-start-step');
    await pastePayload(offer(), 'start');
    await revealReply();
    await user.click(screen.getByTestId('pairing-reply-shown'));
    await screen.findByTestId('pairing-verification-code');
    await user.click(screen.getByTestId('pairing-verification-confirm'));
    expect(screen.queryByTestId('pair-device-complete')).not.toBeInTheDocument();
    results[0](false, error);
    expect(await screen.findByTestId(banner)).toBeInTheDocument();
  });

  it('does not declare devices paired when adoption refuses the identity', async () => {
    // The registry refuses a known device presenting a different key. The
    // dialog must show that refusal — a "Devices paired" it had already
    // declared would be a lie about the one thing it exists to establish.
    // Driven as the answering device, whose fixture holds peer parameters once
    // it has answered — the showing half's fixture never mints them.
    const catchUp: PeerCatchUp = {
      adopt: () =>
        Promise.reject(
          new PairingError(PairingErrorCode.TrustedKeyMismatch, 'stored key differs'),
        ),
      stop: () => undefined,
    };
    const user = userEvent.setup();
    renderDialogWithCatchUp(catchUp);
    await screen.findByTestId('pairing-start-step');
    await pastePayload(offer(), 'start');
    await revealReply();
    await user.click(screen.getByTestId('pairing-reply-shown'));
    await screen.findByTestId('pairing-verification-code');

    await user.click(screen.getByTestId('pairing-verification-confirm'));

    expect(await screen.findByTestId('pair-device-key-mismatch')).toBeInTheDocument();
    expect(screen.queryByTestId('pair-device-complete')).not.toBeInTheDocument();
  });
});

describe('PairDeviceDialog, when it is the device that read a code', () => {
  it('only offers input once it can handle the first code, even while gathering', async () => {
    const user = userEvent.setup();
    const first = readySignaller();
    first.adapter.createOffer = () => new Promise(() => undefined);
    let open: () => void = () => { throw new Error('The session has not started'); };
    const pending = new Promise<PairingSignaller>((resolve) => {
      open = () => { resolve(first); };
    });
    const createSignaller = vi.fn(async () => readySignaller()).mockReturnValueOnce(pending);
    renderWithProviders(
      <PairDeviceDialog open onOpenChange={vi.fn()} createSignaller={createSignaller} />,
    );
    await user.click(await screen.findByTestId('pairing-start-scan'));
    expect(screen.queryByTestId('pairing-code-scanner')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('Preparing the scanner');
    await act(async () => { open(); });
    const [part] = splitIntoQrParts({ sessionId: SESSION, text: await encodePairingPayload(offer()) });
    await user.click(await screen.findByLabelText('Or paste the code text'));
    await user.paste(part);
    await user.keyboard('{Enter}');
    expect(await revealReply()).toBeVisible();
    expect(createSignaller).toHaveBeenCalledTimes(2);
  });

  it('can answer a Mac even when the phone could not gather its own offer', async () => {
    const initial = readySignaller();
    const noRoute = new PairingError(PairingErrorCode.LocalConnectivity, 'PRIVATE');
    initial.adapter.createOffer = () => Promise.reject(noRoute);
    const close = vi.spyOn(initial.session, 'close');
    const dispose = vi.spyOn(initial.adapter, 'dispose');
    const joiner = readySignaller();
    const createSignaller = vi.fn(async () => joiner).mockResolvedValueOnce(initial);
    const user = userEvent.setup();
    renderWithProviders(
      <PeerCatchUpContext.Provider value={successfulCatchUp}>
        <PairDeviceDialog open onOpenChange={vi.fn()} createSignaller={createSignaller} />
      </PeerCatchUpContext.Provider>,
    );
    const message = await screen.findByTestId('pairing-scan-instead');
    expect(message).toHaveAttribute('role', 'status');
    expect(message).not.toHaveTextContent('PRIVATE');
    expect(close).toHaveBeenCalledOnce();
    expect(dispose).toHaveBeenCalledOnce();
    expect(screen.queryByTestId('pairing-show-code')).toBeNull();
    expect(screen.getByRole('button', { name: 'Use the camera' })).toBeVisible();
    const [part] = splitIntoQrParts({ sessionId: SESSION, text: await encodePairingPayload(offer()) });
    await user.click(screen.getByLabelText('Or paste the code text'));
    await user.paste(part);
    await user.keyboard('{Enter}');
    expect(await revealReply()).toBeVisible();
    expect(createSignaller).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId('pair-device-complete')).toBeNull();
    await user.click(screen.getByTestId('pairing-reply-shown'));
    await user.click(screen.getByTestId('pairing-verification-confirm'));
    expect(await screen.findByTestId('pair-device-complete')).toBeVisible();
  });

  it('does not open a new connection for a scan that finishes after dismissal', async () => {
    const signaller = readySignaller();
    const createSignaller = vi.fn(async () => readySignaller());
    const dispatch = vi.fn();
    const started = await startPairingExchange({
      role: 'initiator', createSignaller: async () => signaller, isDismissed: () => false,
      adopt: vi.fn(), dispatch: vi.fn(),
    });
    if (!started) throw new Error('Expected an active exchange');
    await takeScannedPayload({
      ...started, payload: await encodePairingPayload(offer()), createSignaller,
      adopt: vi.fn(), dispatch, isDismissed: () => true,
    });
    expect(createSignaller).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('answers a scanned offer and hands the reply back', async () => {
    renderDialog();
    await screen.findByTestId('pairing-start-step');

    await pastePayload(offer(), 'start');

    expect(await revealReply()).toBeInTheDocument();
    // Its own offer goes with the role: a device cannot answer a description it
    // authored, so that code would finish nothing.
    expect(
      screen.queryByRole('img', { name: 'Pairing code from this device' }),
    ).not.toBeInTheDocument();
  });

  it.each(['resolve', 'reject'])('keeps the scanned session when the old offer ends with %s', async (outcome) => {
    const initial = readySignaller();
    const joiner = readySignaller();
    let finish = (): void => undefined;
    initial.adapter.createOffer = () => new Promise<PairingOffer>((resolve, reject) => {
      finish = () => {
        if (outcome === 'reject') reject(new Error('Closed while gathering'));
        else resolve(offer());
      };
    });
    let state = initialExchangeState;
    const adopt = vi.fn();
    const options = {
      adopt, isDismissed: () => false,
      dispatch: (action: PairingExchangeAction) => { state = pairingExchangeReducer(state, action); },
    };
    const gathering = startPairingExchange({
      ...options, role: 'initiator', createSignaller: async () => initial,
    });
    await vi.waitFor(() => expect(adopt).toHaveBeenCalledTimes(1));
    await answerScannedOffer({
      ...options, previous: initial, createSignaller: async () => joiner,
      payload: await encodePairingPayload(offer()),
    });
    expect(initial.closed()).toBe(true);
    expect(state).toMatchObject({ role: 'joiner', phase: 'awaiting-confirmation' });
    const confirming = state;
    finish();
    await gathering;
    expect(state).toBe(confirming);
    expect(adopt).toHaveBeenLastCalledWith(joiner, expect.anything());
    expect(joiner.closed()).toBe(false);
  });

  it('shows no code on the screen the scan itself lands on', async () => {
    renderDialog();
    await screen.findByTestId('pairing-start-step');

    await pastePayload(offer(), 'start');

    // The step replaces the scanner the instant the payload decodes, with the
    // press that submitted it still under the user's finger. A code here would
    // share its screen with the action that dismisses it, and the reply cannot
    // be minted twice — so the exchange would have to start again on both
    // devices.
    expect(await screen.findByTestId('pairing-reply-step')).toBeInTheDocument();
    expect(screen.queryByTestId('pairing-code-display')).not.toBeInTheDocument();
    expect(screen.queryByTestId('pairing-reply-shown')).not.toBeInTheDocument();
  });

  it('holds the digits back until the reply has been handed over', async () => {
    const user = userEvent.setup();
    renderDialog();
    await screen.findByTestId('pairing-start-step');
    await pastePayload(offer(), 'start');
    await revealReply();

    // The peer cannot show its digits until it has read this code, so comparing
    // them now would be a comparison with nothing.
    expect(screen.queryByTestId('pairing-verification-code')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('pairing-reply-shown'));

    expect(await screen.findByTestId('pairing-verification-code')).toHaveTextContent(CODE);
  });

  it('lets the digits give the reply code back, in case the peer missed it', async () => {
    const user = userEvent.setup();
    renderDialog();
    await screen.findByTestId('pairing-start-step');
    await pastePayload(offer(), 'start');
    await revealReply();
    await user.click(screen.getByTestId('pairing-reply-shown'));
    await screen.findByTestId('pairing-verification-code');

    await user.click(screen.getByTestId('pairing-reply-show-code'));

    // The same reply, not a fresh one: answering is replay-guarded, and a second
    // answer would move the digits the peer is already comparing against.
    expect(
      await screen.findByRole('img', { name: 'Reply code from this device' }),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('pairing-verification-code')).not.toBeInTheDocument();
  });

  it('does not complete until this user confirms too', async () => {
    const user = userEvent.setup();
    renderDialog();
    await screen.findByTestId('pairing-start-step');
    await pastePayload(offer(), 'start');
    await revealReply();
    await user.click(screen.getByTestId('pairing-reply-shown'));
    await screen.findByTestId('pairing-verification-code');

    expect(screen.queryByTestId('pair-device-complete')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('pairing-verification-confirm'));

    expect(await screen.findByTestId('pair-device-complete')).toBeInTheDocument();
  });

  it('says so when the camera was pointed at this screen', async () => {
    renderDialog();
    await screen.findByTestId('pairing-start-step');

    // Answering a description this device authored would pair it with itself.
    await pastePayload(offer(LOCAL_DEVICE), 'start');

    expect(await screen.findByTestId('pairing-own-code')).toBeInTheDocument();
    // The scanner stays open: the user has somewhere to go with the right code.
    expect(screen.getByTestId('pairing-code-scanner')).toBeInTheDocument();
  });
});
