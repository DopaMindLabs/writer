import { useTranslation } from 'react-i18next';
import { TypographyLabel, TypographyP } from '@dopamindlabs/writer-ui/typography';

export const CanvasEmptyState = () => {
  const { t } = useTranslation('screens');
  return (
    <div
      data-testid="brain-canvas-empty"
      className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
    >
      <div>
        <TypographyP variant="emptyHint">
          {t('brainSpace.canvas.emptyTitle')}
        </TypographyP>
        <TypographyLabel className="mt-1">
          {t('brainSpace.canvas.emptyHint')}
        </TypographyLabel>
      </div>
    </div>
  );
};
