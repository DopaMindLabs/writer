import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import type { Citation } from '@/db/schema';
import { appLogger } from '@/lib/appLogger';
import { formatInTextCitation } from '@/lib/citations/inText';

interface CopyInTextButtonProps {
  citation: Citation;
  testId: string;
}

/** Phone only: copies "(Smith and Lee, 2003)", ready to paste where the citation belongs. */
export const CopyInTextButton = ({ citation, testId }: CopyInTextButtonProps) => {
  const { t } = useTranslation('screens');
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(formatInTextCitation(citation)).then(
      () => { setCopied(true); },
      (err: unknown) => { appLogger.error('Failed to copy the citation', err); },
    );
  };
  return (
    <Button kind="secondary" size="sm" onClick={copy} className="md:hidden" data-testid={testId}>
      {t(copied ? 'citations.row.copiedInText' : 'citations.row.copyInText')}
    </Button>
  );
};
