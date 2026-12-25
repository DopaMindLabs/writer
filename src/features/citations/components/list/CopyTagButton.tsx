import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { Check, Copy } from '@dopamindlabs/writer-ui/icons';
import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const CopyTagButton = ({
  value,
  testId,
}: {
  value: string;
  testId?: string;
}) => {
  const { t } = useTranslation('screens');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => { setCopied(false); }, 1500);
    } catch {
      // ignore — clipboard may be blocked in some contexts
    }
  };

  return (
    <IconButton
      icon={copied ? Check : Copy}
      label={
        copied
          ? t('citations.row.copiedTagAria', { value })
          : t('citations.row.copyTagAria', { value })
      }
      title={copied ? t('citations.row.copiedTitle') : t('citations.row.copyTag')}
      onClick={() => { void handleCopy(); }}
      iconSize="xs"
      className="h-5 w-5"
      data-testid={testId}
    />
  );
};
