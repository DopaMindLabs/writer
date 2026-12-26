import { cn } from '@dopamindlabs/writer-ui/cn';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { CitationTypeSelect } from '@/features/citations/components/CitationTypeSelect';

export const BulkSetTypeSelect = ({
  onSetType,
}: {
  readonly onSetType: (type: Citation['type']) => void;
}) => {
  const { t } = useTranslation('screens');
  return (
    <Label
      tone="ink3"
      weight="regular"
      className={cn(eyebrowRecipe({ tone: 'inherit' }), 'flex items-center gap-2')}
    >
      {t('citations.bulk.setTypePrompt')}
      <CitationTypeSelect
        value=""
        onChange={onSetType}
        label={t('citations.bulk.setTypeAria')}
        placeholder={t('citations.bulk.chooseOption')}
        testId="citations-bulk-set-type"
      />
    </Label>
  );
};
