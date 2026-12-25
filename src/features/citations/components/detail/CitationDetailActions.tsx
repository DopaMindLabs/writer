import { Button } from '@dopamindlabs/writer-ui/Button';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';

interface CitationDetailActionsProps {
  citation: Citation;
  detailTestId: string;
  onEdit: () => void;
  onDelete: () => void;
}

export const CitationDetailActions = ({
  citation: c,
  detailTestId,
  onEdit,
  onDelete,
}: CitationDetailActionsProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="mt-3 flex items-center justify-between text-[12px]">
      <span
        className={eyebrowRecipe()}
        data-testid={`${detailTestId}-used`}
      >
        {c.useCount > 0
          ? t('citations.row.usedCount', { count: c.useCount })
          : t('citations.row.unused')}
      </span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onDelete}
          className="text-ink-3 hover:text-ink"
          data-testid={`${detailTestId}-delete`}
        >
          {t('citations.edit.delete')}
        </button>
        <Button
          kind="ghost"
          size="sm"
          onClick={onEdit}
          data-testid={`${detailTestId}-edit`}
        >
          {t('citations.edit.edit')}
        </Button>
      </div>
    </div>
  );
};
