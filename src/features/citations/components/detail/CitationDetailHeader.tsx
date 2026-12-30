import { Checkbox, CloseIcon, cn, IconButton, Label } from '@dopamindlabs/writer-ui';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';

interface CitationDetailHeaderProps {
  citation: Citation;
  detailTestId: string;
  isSelected: boolean;
  onToggleSelect: () => void;
  onClose: () => void;
}

export const CitationDetailHeader = ({
  citation: c,
  detailTestId,
  isSelected,
  onToggleSelect,
  onClose,
}: CitationDetailHeaderProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="mb-3 flex items-center justify-between">
      <Label
        tone="ink3"
        weight="regular"
        className={cn(eyebrowRecipe({ tone: 'inherit' }), 'flex items-center gap-2')}
      >
        <Checkbox
          checked={isSelected}
          onChange={onToggleSelect}
          aria-label={t('citations.row.selectCitationAria', { key: c.key })}
          data-testid={`${detailTestId}-select`}
        />
        {c.key}
      </Label>
      <IconButton
        icon={CloseIcon}
        label={t('citations.row.collapseCitationAria', { key: c.key })}
        onClick={onClose}
        iconSize="xs"
        className="h-5 w-5"
        data-testid={`${detailTestId}-close`}
      />
    </div>
  );
};
