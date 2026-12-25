import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import type { Citation } from '@/db/schema';
import { currentPrincipal, newEntityMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { newId } from '@/shared/utils/ids';
import { parseBibtexText, importCitations } from '@/features/citations/utils/bibtex';

export interface ManualAddOptions {
  spaceId: string;
  onClose: () => void;
  onStatus: (status: string | null) => void;
}

export const useManualAdd = ({
  spaceId,
  onClose,
  onStatus,
}: ManualAddOptions) => {
  const { t } = useTranslation('screens');
  const [raw, setRaw] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    if (!raw.trim()) return;
    setSubmitting(true);
    try {
      if (raw.trim().startsWith('@')) {
        const parsed = await parseBibtexText(raw, spaceId, await currentPrincipal());
        const { added, skipped } = await importCitations(parsed);
        const addedPlural = added === 1 ? '' : 's';
        const skippedSuffix =
          skipped > 0
            ? t('citations.skippedSuffixShort', { skipped })
            : '';
        onStatus(
          t('citations.imported', { added, addedPlural, skippedSuffix }),
        );
      } else {
        const newCitation: Citation = {
          ...newEntityMetadata(spaceId, await currentPrincipal()),
          id: newId(),
          spaceId,
          key: `manual-${String(Date.now())}`,
          authors: '(unknown)',
          title: raw.trim(),
          year: 0,
          type: 'misc',
          useCount: 0,
        };
        await db.citations.add(newCitation);
        onStatus(t('citations.addedOne'));
      }
      setRaw('');
      onClose();
    } catch (err) {
      onStatus(
        t('citations.failedManual', {
          message:
            err instanceof Error ? err.message : t('citations.unknownError'),
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return { raw, setRaw, submitting, onSubmit };
};
