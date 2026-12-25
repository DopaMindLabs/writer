import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { CitationDetailActions } from './CitationDetailActions';
import { CitationDetailFields } from './CitationDetailFields';
import { CitationDetailHeader } from './CitationDetailHeader';

interface CitationDetailRowProps {
  citation: Citation;
  xPad: string;
  isSelected: boolean;
  onToggleSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

export const CitationDetailRow = ({
  citation: c,
  xPad,
  isSelected,
  onToggleSelect,
  onEdit,
  onDelete,
  onClose,
}: CitationDetailRowProps) => {
  const { t } = useTranslation('screens');
  const labelCls = eyebrowRecipe();
  const valueCls = 'text-[13px] text-ink';

  const detailTestId = `citation-detail-${c.id}`;
  return (
    <div
      className={cn('border-b border-rule bg-paper-2 py-3 md:py-4', xPad)}
      data-testid={detailTestId}
    >
      <CitationDetailHeader
        citation={c}
        detailTestId={detailTestId}
        isSelected={isSelected}
        onToggleSelect={onToggleSelect}
        onClose={onClose}
      />
      <CitationDetailFields
        citation={c}
        detailTestId={detailTestId}
        labelCls={labelCls}
        valueCls={valueCls}
      />
      <div className="mt-3 flex flex-col gap-1">
        <span className={labelCls}>{t('citations.edit.titleLabel')}</span>
        <span
          className={cn(valueCls, 'font-serif')}
          data-testid={`${detailTestId}-title`}
        >
          {c.title === '(untitled)' ? t('citations.edit.untitled') : c.title}
        </span>
      </div>
      <CitationDetailActions
        citation={c}
        detailTestId={detailTestId}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
};
