import { useTranslation } from 'react-i18next';
import type { QrScanner } from 'writer-qr/scan';
import { Button } from '@/components/ui/Button';
import { DialogClose, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { PairDeviceDialogBody } from './PairDeviceDialogBody';
import { PairingCountdown } from './PairingCountdown';
import { usePairingExchange, type UsePairingExchangeOptions } from './usePairingExchange';

export interface PairingAttemptProps extends UsePairingExchangeOptions {
  scanner?: QrScanner;
  retry: () => void;
}

export const PairingAttempt = ({ scanner, retry, ...options }: PairingAttemptProps) => {
  const { t } = useTranslation('screens');
  const exchange = usePairingExchange(options);
  const retryable = exchange.phase === 'scan-only' ||
    ['expired', 'local-connectivity', 'interrupted'].includes(exchange.failureReason ?? '');
  const pending = ['connecting', 'waiting', 'verifying'].includes(exchange.phase);
  return (
    <>
      <DialogHeader>
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pr-7">
          <DialogTitle className="max-sm:text-base">{t('settings.pairing.title')}</DialogTitle>
          {exchange.expiresAt !== null && (
            <PairingCountdown key={exchange.expiresAt} expiresAt={exchange.expiresAt} />
          )}
        </div>
        <DialogDescription className="text-left">{t('settings.pairing.subtitle')}</DialogDescription>
      </DialogHeader>
      <PairDeviceDialogBody exchange={exchange} scanner={scanner} />
      {retryable && (
        <Button autoFocus={exchange.failureReason === 'expired'} onClick={retry}>
          {t('settings.pairing.retry')}
        </Button>
      )}
      {pending && (
        <DialogClose asChild>
          <Button kind="secondary">{t('settings.pairing.cancel')}</Button>
        </DialogClose>
      )}
    </>
  );
};
