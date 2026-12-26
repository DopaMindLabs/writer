import { useTranslation } from 'react-i18next';

export const CanvasPendingHint = () => {
  const { t } = useTranslation('screens');
  return (
    <div
      data-testid="brain-canvas-pending-hint"
      className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-ink bg-paper px-3 py-1 font-sans text-[12px] text-ink"
    >
      {t('brainSpace.canvas.pendingHint')}
    </div>
  );
};
