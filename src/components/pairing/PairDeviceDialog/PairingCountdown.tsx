import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TypographyMuted } from '@/components/ui/typography';

const secondsLeft = (deadline: number) => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));

/** Keep ticks local so the scanner and QR surface stay still. Only expiry is announced. */
export const PairingCountdown = ({ expiresAt }: { expiresAt: number }) => {
  const { t } = useTranslation('screens');
  const [seconds, setSeconds] = useState(() => secondsLeft(expiresAt));
  useEffect(() => {
    const refresh = () => { setSeconds(secondsLeft(expiresAt)); };
    const timer = window.setInterval(refresh, 1000);
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('pageshow', refresh);
    };
  }, [expiresAt]);

  const time = `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;
  return (
    <TypographyMuted variant="xs" role="timer" aria-live="off" className="tabular-nums">
      {t('settings.pairing.expiresIn', { time })}
    </TypographyMuted>
  );
};
