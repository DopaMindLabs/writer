import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';

export const PairingReplyCopy = ({ symbols }: { symbols: readonly string[] }) => {
  const { t } = useTranslation('screens');
  const [result, setResult] = useState<'copySuccess' | 'copyBlocked' | null>(null);

  const copy = async (): Promise<void> => {
    try {
      // Safari requires the write in the original button gesture. A space
      // separates symbols without being stripped by single-line paste fields.
      await navigator.clipboard.writeText(symbols.join(' '));
      setResult('copySuccess');
    } catch {
      setResult('copyBlocked');
    }
  };

  return (
    <>
      <Button kind="secondary" className="min-h-11" onClick={() => { void copy(); }}>
        {t('settings.pairing.copyReply')}
      </Button>
      {result && (
        <p className="col-span-full text-caption text-ink-2" role="status">
          {t(`settings.pairing.${result}`)}
        </p>
      )}
    </>
  );
};
