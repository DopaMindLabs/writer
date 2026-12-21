import { useTranslation } from 'react-i18next';
import type { QrScanner } from 'writer-qr/scan';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { StatusGlyph } from '@/components/ui/StatusGlyph';
import { PairingVerification } from '@/components/pairing/PairingVerification/PairingVerification';
import { PairingOfferStep } from './PairingOfferStep';
import { PairingReplyStep } from './PairingReplyStep';
import type { PairingExchange } from './usePairingExchange';

/**
 * What the dialog shows for the phase the exchange is in — one thing at a time.
 *
 * Separated from the dialog frame so each stays one readable unit: the frame
 * owns the modal, this owns the flow. Every phase resolves to a single step with
 * a single action, so the user is never looking at a code beside a scanner, or a
 * code beside a verification gate, working out which of the two is their turn.
 */

export interface PairDeviceDialogBodyProps {
  exchange: PairingExchange;
  /** Injected in tests and stories; defaults to the real detector. */
  scanner?: QrScanner;
}

const progressFor = (phase: PairingExchange['phase']) =>
  phase === 'connecting' || phase === 'waiting' || phase === 'verifying' ? phase : undefined;

/** The comparison, once this device has nothing left to hand over. */
const verification = (exchange: PairingExchange) =>
  exchange.peer === null ? null : (
    <PairingVerification
      code={exchange.peer.verificationCode}
      onConfirm={exchange.confirm}
      progress={progressFor(exchange.phase)}
    />
  );

export const PairDeviceDialogBody = ({ exchange, scanner }: PairDeviceDialogBodyProps) => {
  const { t } = useTranslation('screens');

  // `creating` deliberately falls through to the offer step: the start choice
  // needs no payload, so gathering never blocks the first screen — only the
  // showing posture waits, and it names the wait itself.

  if (exchange.phase === 'failed') {
    // A named reason carries its own advice — a too-large payload will not
    // shrink on retry, an expired code needs a fresh one, and a device whose
    // identity key changed must not be retried at all. Every other failure
    // stays generic (threat model §5.11).
    const reason = exchange.failureReason;
    const named = {
      'local-connectivity': { testId: 'pair-device-connectivity', copy: 'settings.pairing.connectivity' },
      interrupted: { testId: 'pair-device-interrupted', copy: 'settings.pairing.interrupted' },
      'reconnect-mismatch': { testId: 'pair-device-reconnect-mismatch', copy: 'settings.pairing.reconnectMismatch' },
      'too-large': { testId: 'pair-device-too-large', copy: 'settings.pairing.tooLarge' },
      expired: { testId: 'pair-device-expired', copy: 'settings.pairing.expired' },
      'key-confirmation-failed': {
        testId: 'pair-device-key-conflict',
        copy: 'settings.pairing.keyConfirmationFailed',
      },
      'trusted-key-mismatch': {
        testId: 'pair-device-key-mismatch',
        copy: 'settings.pairing.keyMismatch',
      },
    } as const;
    const shown =
      reason === null
        ? { testId: 'pair-device-failed', copy: 'settings.pairing.failed' }
        : named[reason];
    return (
      <InlineBanner kind="error" role={reason === 'expired' ? 'alert' : 'status'} data-testid={shown.testId}>
        {t(shown.copy)}
      </InlineBanner>
    );
  }

  if (exchange.phase === 'authenticating') {
    return (
      <StatusGlyph kind="info" role="status" data-testid="pair-device-authenticating">
        {t('settings.pairing.authenticating')}
      </StatusGlyph>
    );
  }

  if (exchange.phase === 'complete') {
    return (
      <InlineBanner
        kind="success"
        title={t('settings.pairing.complete.title')}
        data-testid="pair-device-complete"
      >
        {t('settings.pairing.complete.body')}
      </InlineBanner>
    );
  }

  if (progressFor(exchange.phase)) return verification(exchange);

  if (exchange.phase === 'awaiting-confirmation') {
    // The reading device has a code to hand back before anyone can compare
    // digits; the device that was read has nothing left but the comparison.
    return exchange.role === 'joiner' ? (
      <PairingReplyStep exchange={exchange} />
    ) : (
      verification(exchange)
    );
  }

  return <PairingOfferStep exchange={exchange} scanner={scanner} />;
};
