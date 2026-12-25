import { Checkbox } from '@dopamindlabs/writer-ui/Checkbox';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';

interface CitationsListHeaderProps {
  xPad: string;
  isCompact: boolean;
  colTemplate: string;
  allVisibleSelected: boolean;
  someVisibleSelected: boolean;
  visibleCount: number;
  onToggleSelectAll: () => void;
}

export const CitationsListHeader = ({
  xPad,
  isCompact,
  colTemplate,
  allVisibleSelected,
  someVisibleSelected,
  visibleCount,
  onToggleSelectAll,
}: CitationsListHeaderProps) => {
  const { t } = useTranslation('screens');
  return (
    <div
      className={cn(
        colTemplate,
        eyebrowRecipe({ size: 9 }),
        'sticky top-0 z-10 hidden gap-4 border-b border-rule bg-paper py-2',
        xPad,
      )}
    >
      <span className="flex items-center">
        <Checkbox
          checked={allVisibleSelected}
          ref={(el) => {
            if (el)
              el.indeterminate = !allVisibleSelected && someVisibleSelected;
          }}
          onChange={onToggleSelectAll}
          aria-label={t('citations.row.selectAllAria')}
          disabled={visibleCount === 0}
          data-testid="citations-select-all"
        />
      </span>
      {!isCompact && <span>{t('citations.columns.tag')}</span>}
      <span>{t('citations.columns.authors')}</span>
      <span>{t('citations.columns.title')}</span>
      <span>{t('citations.columns.year')}</span>
      {!isCompact && <span>{t('citations.columns.type')}</span>}
      {!isCompact && (
        <span className="text-right">{t('citations.columns.used')}</span>
      )}
    </div>
  );
};
