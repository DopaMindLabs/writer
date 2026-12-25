import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import type { Citation } from '@/db/schema';
import { updateReplicatedRow } from '@/lib/writerSyncIntegration/replicatedRowUpdate';
import type { EditDraft } from '@/features/citations/citations.types';

const parseYear = (raw: string): number => {
  const v = raw.trim();
  if (!v) return 0;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : 0;
};

export const useCitationEdit = (
  c: Citation,
  onSaved: () => void,
  onError: (msg: string) => void,
) => {
  const { t } = useTranslation('screens');
  const [draft, setDraft] = useState<EditDraft>({
    key: c.key,
    authors: c.authors,
    title: c.title,
    year: c.year > 0 ? String(c.year) : '',
    type: c.type,
  });
  const [busy, setBusy] = useState(false);

  const handleSave = async () => {
    setBusy(true);
    try {
      const trimmedKey = draft.key.trim() || c.key;
      const trimmedTitle = draft.title.trim() || '(untitled)';
      const trimmedAuthors = draft.authors.trim() || '(unknown)';
      const yearNum = parseYear(draft.year);

      if (trimmedKey !== c.key) {
        const existing = await db.citations
          .where('[spaceId+key]')
          .equals([c.spaceId, trimmedKey])
          .first();
        if (existing && existing.id !== c.id) {
          onError(t('citations.edit.duplicateKey', { key: trimmedKey }));
          setBusy(false);
          return;
        }
      }

      await updateReplicatedRow(db.citations, c.id, {
        key: trimmedKey,
        authors: trimmedAuthors,
        title: trimmedTitle,
        year: yearNum,
        type: draft.type,
      });
      onSaved();
    } catch (err) {
      onError(
        t('citations.failedManual', {
          message:
            err instanceof Error ? err.message : t('citations.unknownError'),
        }),
      );
      setBusy(false);
    }
  };

  return { draft, setDraft, busy, handleSave };
};
