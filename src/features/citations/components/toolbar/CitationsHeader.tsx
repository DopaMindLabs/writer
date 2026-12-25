import { cn } from '@dopamindlabs/writer-ui/cn';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { useTranslation } from 'react-i18next';

export const CitationsHeader = ({
  xPad,
  isCompact,
  count,
}: {
  xPad: string;
  isCompact: boolean;
  count: number;
}) => {
  const { t } = useTranslation('screens');
  return (
    <div className={cn('border-b border-rule py-4', xPad, !isCompact && 'py-6')}>
      <div className="flex items-baseline justify-between">
        <div className={eyebrowRecipe({ tone: 'inherit' })}>
          <span className="text-ink-3">{t('citations.breadcrumb')}</span>
          <span className="text-ink">{t('citations.title')}</span>
        </div>
        <Eyebrow tone="ink4">{t('citations.entries', { count })}</Eyebrow>
      </div>
    </div>
  );
};
