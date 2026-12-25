import { Button } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { BulkSetTypeSelect } from './BulkSetTypeSelect';

interface BulkBarProps {
  xPad: string;
  count: number;
  onClear: () => void;
  onDelete: () => void;
  onSetType: (t: Citation['type']) => void;
}

export const BulkBar = ({ xPad, count, onClear, onDelete, onSetType }: BulkBarProps) => {
  const { t } = useTranslation('screens');
  return (
    <div
      className={cn(
        'flex flex-col gap-2 border-b border-rule bg-paper-2 py-2 text-[11px] md:flex-row md:items-center md:justify-between',
        xPad,
      )}
      role="region"
      aria-label={t('citations.bulk.ariaLabel')}
      data-testid="citations-bulk-bar"
    >
      <span
        className={eyebrowRecipe()}
        data-testid="citations-bulk-bar-count"
      >
        {t('citations.bulk.selectedSummary', { count })}
      </span>
      <div className="flex flex-wrap items-center gap-4">
        <BulkSetTypeSelect onSetType={onSetType} />
        <Button
          kind="ghost"
          size="sm"
          onClick={onDelete}
          data-testid="citations-bulk-delete"
        >
          {t('citations.bulk.deleteSelected')}
        </Button>
        <button
          type="button"
          onClick={onClear}
          className="text-ink-3 hover:text-ink"
          data-testid="citations-bulk-clear"
        >
          {t('citations.bulk.clearSelection')}
        </button>
      </div>
    </div>
  );
};
