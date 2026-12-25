import { cn } from '@dopamindlabs/writer-ui/cn';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { TYPE_LABELS, TYPE_OPTIONS } from '@/features/citations/components/citationTypes';

export const BulkSetTypeSelect = ({
  onSetType,
}: {
  onSetType: (t: Citation['type']) => void;
}) => {
  const { t } = useTranslation('screens');
  return (
    <Label
      tone="ink3"
      weight="regular"
      className={cn(eyebrowRecipe({ tone: 'inherit' }), 'flex items-center gap-2')}
    >
      {t('citations.bulk.setTypePrompt')}
      <select
        defaultValue=""
        onChange={(e) => {
          const v = e.target.value as Citation['type'] | '';
          if (!v) return;
          onSetType(v);
          e.currentTarget.value = '';
        }}
        aria-label={t('citations.bulk.setTypeAria')}
        className="border border-rule bg-paper px-2 py-0.5 text-[12px] text-ink outline-none focus:border-ink"
        data-testid="citations-bulk-set-type"
      >
        <option value="" disabled>
          {t('citations.bulk.chooseOption')}
        </option>
        {TYPE_OPTIONS.map((tOpt) => (
          <option key={tOpt} value={tOpt}>
            {TYPE_LABELS[tOpt]}
          </option>
        ))}
      </select>
    </Label>
  );
};
