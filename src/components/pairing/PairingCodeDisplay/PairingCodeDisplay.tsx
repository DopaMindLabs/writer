import { useId, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { splitIntoQrParts } from 'writer-sync/pairing';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { Label } from '@/components/ui/Label';
import { QrCode } from '@/components/ui/QrCode';
import { TextArea } from '@/components/ui/TextArea';
import { cn } from '@/lib/utils';
import { PairingCodePager } from './PairingCodePager';
import { PairingReplyCopy } from './PairingReplyCopy';

/**
 * One device's half of the pairing exchange, shown for the other device to read.
 *
 * A complete session description does not always fit one symbol, so the payload
 * is split into a bounded sequence and stepped through by hand. The same payload
 * is offered as selectable text beneath: that path needs no camera at all, which
 * is what keeps the flow usable when the camera is declined, absent or
 * unsupported rather than merely degraded.
 */

export interface PairingCodeDisplayProps {
  /** The encoded payload text a peer must read back. */
  payload: string;
  /** Ties every symbol to this session, so a stray scan is recognisable. */
  sessionId: string;
  kind: 'offer' | 'answer';
}

export const PairingCodeDisplay = ({
  payload,
  sessionId,
  kind,
}: PairingCodeDisplayProps) => {
  const { t } = useTranslation('screens');
  const [requested, setRequested] = useState(0);
  const payloadFieldId = useId();

  // A payload over the symbol ceiling is a protocol-level failure, not a
  // rendering one: there is no smaller thing to draw, so it is reported.
  const parts = useMemo(() => {
    try {
      return splitIntoQrParts({ sessionId, text: payload });
    } catch {
      return null;
    }
  }, [payload, sessionId]);

  if (parts === null) {
    return (
      <InlineBanner kind="error" data-testid="pairing-code-too-large">
        {t('settings.pairing.tooLarge')}
      </InlineBanner>
    );
  }

  const index = Math.min(requested, parts.length - 1);
  // One source for both the symbol and the text beneath it. The receiving side
  // reads symbols, so offering the bare payload here would leave the
  // camera-free path unable to complete a pairing at all.
  const symbol = parts.at(index) ?? payload;

  return (
    <div className="flex flex-col gap-2 sm:gap-4" data-testid="pairing-code-display">
      {/* As wide as the dialog allows on a phone: the symbol's modules are the
          thing a camera has to resolve, and every extra pixel helps. */}
      <div className="w-80 max-w-full self-center text-ink">
        <QrCode
          value={symbol}
          label={t(`settings.pairing.qrLabel.${kind}`)}
          unencodableLabel={t('settings.pairing.tooLarge')}
        />
      </div>
      {parts.length > 1 && (
        <PairingCodePager index={index} total={parts.length} onChange={setRequested} />
      )}
      <div className={cn(
        'grid items-end gap-x-2 gap-y-1',
        kind === 'answer' ? 'grid-cols-[minmax(0,1fr)_auto]' : 'grid-cols-1',
      )}>
        <Label className="col-span-full" htmlFor={payloadFieldId} tone="ink2">
          {kind === 'answer' ? t('settings.pairing.symbolLabel') : t('settings.pairing.payloadLabel')}
        </Label>
        <TextArea
          id={payloadFieldId}
          readOnly
          value={symbol}
          rows={1}
          className="min-h-11 min-w-0 font-mono text-base"
          spellCheck={false}
          data-testid="pairing-code-payload"
        />
        {kind === 'answer' && <PairingReplyCopy key={sessionId} symbols={parts} />}
      </div>
    </div>
  );
};
