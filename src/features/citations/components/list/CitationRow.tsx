import { Checkbox } from '@dopamindlabs/writer-ui/Checkbox';
import { cn } from '@dopamindlabs/writer-ui/cn';
import type { MouseEvent, KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { CitationRowMainCells } from './CitationRowMainCells';
import { CitationRowMeta } from './CitationRowMeta';

interface CitationRowProps {
  citation: Citation;
  isCompact: boolean;
  colTemplate: string;
  xPad: string;
  isSelected: boolean;
  onToggleSelect: () => void;
  onExpand: () => void;
}

export const CitationRow = ({
  citation: c,
  isCompact,
  colTemplate,
  xPad,
  isSelected,
  onToggleSelect,
  onExpand,
}: CitationRowProps) => {
  const { t } = useTranslation('screens');
  const handleRowClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('input, button, a, select, label')) return;
    onExpand();
  };

  const handleRowKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onExpand();
    }
  };

  const rowTestId = `citation-row-${c.id}`;
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleRowClick}
      onKeyDown={handleRowKeyDown}
      aria-label={t('citations.row.viewCitationAria', { key: c.key })}
      data-testid={rowTestId}
      className={cn(
        'flex cursor-pointer flex-col gap-1 border-b border-rule py-3 hover:bg-paper-2 focus:bg-paper-2 focus:outline-none md:items-baseline md:gap-4 md:py-2.5',
        colTemplate,
        xPad,
      )}
    >
      <span className="flex items-center">
        <Checkbox
          checked={isSelected}
          onChange={onToggleSelect}
          onClick={(e) => { e.stopPropagation(); }}
          aria-label={t('citations.row.selectCitationAria', { key: c.key })}
          data-testid={`${rowTestId}-select`}
        />
      </span>
      <CitationRowMainCells
        citation={c}
        isCompact={isCompact}
        rowTestId={rowTestId}
      />
      <CitationRowMeta citation={c} isCompact={isCompact} rowTestId={rowTestId} />
    </div>
  );
};
