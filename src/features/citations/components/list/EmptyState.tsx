import { TypographyP, TypographyMuted } from '@dopamindlabs/writer-ui/typography';
import { useTranslation } from 'react-i18next';

export const EmptyState = ({ hasCitations }: { hasCitations: boolean }) => {
  const { t } = useTranslation('screens');
  return (
    <div
      className="flex items-center justify-center px-4 py-20 md:px-10"
      data-testid="citations-empty"
    >
      <div className="text-center">
        <TypographyP
          variant="empty"
          className="text-[20px]"
          data-testid="citations-empty-title"
        >
          {t('citations.empty')}
        </TypographyP>
        <TypographyMuted
          className="mt-2 text-[13px]"
          data-testid="citations-empty-hint"
        >
          {hasCitations
            ? t('citations.noMatch')
            : t('citations.importHint')}
        </TypographyMuted>
      </div>
    </div>
  );
};
