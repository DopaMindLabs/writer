import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import type { OpenRowState } from '@/features/citations/citations.types';
import { CitationDetailRow } from '@/features/citations/components/detail/CitationDetailRow';
import { CitationEditRow } from '@/features/citations/components/edit/CitationEditRow';
import { CitationRow } from './CitationRow';

interface CitationRowItemProps {
  citation: Citation;
  open: OpenRowState;
  isCompact: boolean;
  colTemplate: string;
  xPad: string;
  isSelected: boolean;
  onToggleSelect: () => void;
  onSetOpenRow: Dispatch<SetStateAction<OpenRowState>>;
  onStatus: (s: string | null) => void;
  onDeleteCitation: (c: Citation) => void;
}

export const CitationRowItem = ({
  citation: c,
  open,
  isCompact,
  colTemplate,
  xPad,
  isSelected,
  onToggleSelect,
  onSetOpenRow,
  onStatus,
  onDeleteCitation,
}: CitationRowItemProps) => {
  const { t } = useTranslation('screens');
  const mode = open?.id === c.id ? open.mode : null;
  if (mode === 'edit') {
    return (
      <CitationEditRow
        citation={c}
        xPad={xPad}
        onCancel={() => { onSetOpenRow({ id: c.id, mode: 'view' }); }}
        onSaved={() => {
          onSetOpenRow({ id: c.id, mode: 'view' });
          onStatus(t('citations.edit.updated'));
        }}
        onDelete={() => { onDeleteCitation(c); }}
        onError={(msg) => { onStatus(msg); }}
      />
    );
  }
  if (mode === 'view') {
    return (
      <CitationDetailRow
        citation={c}
        xPad={xPad}
        isSelected={isSelected}
        onToggleSelect={onToggleSelect}
        onEdit={() => { onSetOpenRow({ id: c.id, mode: 'edit' }); }}
        onDelete={() => { onDeleteCitation(c); }}
        onClose={() => { onSetOpenRow(null); }}
      />
    );
  }
  return (
    <CitationRow
      citation={c}
      isCompact={isCompact}
      colTemplate={colTemplate}
      xPad={xPad}
      isSelected={isSelected}
      onToggleSelect={onToggleSelect}
      onExpand={() => { onSetOpenRow({ id: c.id, mode: 'view' }); }}
    />
  );
};
