import type { Dispatch, SetStateAction } from 'react';
import type { Citation } from '@/core/database/schema';
import type { OpenRowState } from '@/features/citations/citations.types';
import { CitationRowItem } from './CitationRowItem';
import { CitationsListHeader } from './CitationsListHeader';
import { EmptyState } from './EmptyState';

interface CitationsListProps {
  xPad: string;
  isCompact: boolean;
  colTemplate: string;
  totalInSpace: number;
  pageRows: Citation[];
  openRow: OpenRowState;
  selected: Set<string>;
  visibleCount: number;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  onToggleSelectAll: () => void;
  onToggleSelect: (id: string) => void;
  onSetOpenRow: Dispatch<SetStateAction<OpenRowState>>;
  onStatus: (s: string | null) => void;
  onDeleteCitation: (c: Citation) => void;
}

export const CitationsList = ({
  xPad,
  isCompact,
  colTemplate,
  totalInSpace,
  pageRows,
  openRow,
  selected,
  visibleCount,
  allVisibleSelected,
  someVisibleSelected,
  onToggleSelectAll,
  onToggleSelect,
  onSetOpenRow,
  onStatus,
  onDeleteCitation,
}: CitationsListProps) => {
  return (
    <div className="flex-1 overflow-auto" data-tour="tour-citations-list">
      <CitationsListHeader
        xPad={xPad}
        isCompact={isCompact}
        colTemplate={colTemplate}
        allVisibleSelected={allVisibleSelected}
        someVisibleSelected={someVisibleSelected}
        visibleCount={visibleCount}
        onToggleSelectAll={onToggleSelectAll}
      />

      {pageRows.length === 0 ? (
        <EmptyState hasCitations={totalInSpace > 0} />
      ) : (
        pageRows.map((c) => (
          <CitationRowItem
            key={c.id}
            citation={c}
            open={openRow?.id === c.id ? openRow : null}
            isCompact={isCompact}
            colTemplate={colTemplate}
            xPad={xPad}
            isSelected={selected.has(c.id)}
            onToggleSelect={() => { onToggleSelect(c.id); }}
            onSetOpenRow={onSetOpenRow}
            onStatus={onStatus}
            onDeleteCitation={onDeleteCitation}
          />
        ))
      )}
    </div>
  );
};
