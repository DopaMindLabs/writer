import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import type { OpenRowState } from '@/features/citations/citations.types';
import {
  deleteCitation as deleteCitationById,
  deleteCitations,
  setCitationsType,
} from '@/features/citations/repositories/citationRepository';

interface MutationActionsDeps {
  selected: Set<string>;
  setStatus: Dispatch<SetStateAction<string | null>>;
  setSelected: Dispatch<SetStateAction<Set<string>>>;
  setOpenRow: Dispatch<SetStateAction<OpenRowState>>;
}

export const useMutationActions = ({
  selected,
  setStatus,
  setSelected,
  setOpenRow,
}: MutationActionsDeps) => {
  const { t } = useTranslation('screens');

  const handleBulkDelete = async () => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const ok = window.confirm(
      t('citations.bulk.confirmDelete', { count: ids.length }),
    );
    if (!ok) return;
    await deleteCitations(ids);
    setSelected(new Set());
    setStatus(t('citations.bulk.deleted', { count: ids.length }));
  };

  const deleteCitation = async (c: Citation) => {
    const confirmMsg =
      c.useCount > 0
        ? t('citations.edit.confirmDeleteUsed', { count: c.useCount })
        : t('citations.edit.confirmDeleteSingle', { key: c.key });
    if (!window.confirm(confirmMsg)) return;
    try {
      await deleteCitationById(c.id);
      setOpenRow((cur) => (cur?.id === c.id ? null : cur));
      setSelected((prev) => {
        if (!prev.has(c.id)) return prev;
        const next = new Set(prev);
        next.delete(c.id);
        return next;
      });
      setStatus(t('citations.edit.deleteOne'));
    } catch (err) {
      setStatus(
        t('citations.failedManual', {
          message:
            err instanceof Error ? err.message : t('citations.unknownError'),
        }),
      );
    }
  };

  const handleBulkSetType = async (type: Citation['type']) => {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    await setCitationsType(ids, type);
    setStatus(
      t('citations.bulk.typeApplied', { type, count: ids.length }),
    );
  };

  return { handleBulkDelete, deleteCitation, handleBulkSetType };
};
