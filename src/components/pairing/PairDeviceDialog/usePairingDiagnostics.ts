import { useEffect, useRef } from 'react';
import { appLogger } from '@/lib/appLogger';
import type { PairingExchangeState } from './pairingExchangeReducer';

/** Never retain the user agent, device identifiers, error text or signalling data. */
const platformVersion = (): string => {
  const agent = navigator.userAgent;
  const ios = /(?:iPhone|CPU) OS (\d{1,3})/.exec(agent);
  if (ios) return 'iOS ' + ios[1];
  const mac = /Mac OS X (\d{1,3})/.exec(agent);
  if (mac) return 'macOS ' + mac[1];
  const engine = /(?:Chrome|Firefox)\/(\d{1,3})/.exec(agent);
  return engine?.[0] ?? 'other';
};

/** One local console entry per visible transition. No remote reporting or persistence. */
export const usePairingDiagnostics = ({ phase, failureReason }: PairingExchangeState): void => {
  const start = useRef<number | null>(null);
  useEffect(() => {
    const now = performance.now();
    start.current ??= now;
    appLogger.info('device pairing', {
      stage: phase,
      elapsedMs: Math.round(now - start.current),
      platform: platformVersion(),
      failure: phase === 'failed' ? failureReason ?? 'unknown' : null,
    });
  }, [failureReason, phase]);
};
