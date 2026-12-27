import type { ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionLabel } from '@/components/ui/SectionLabel';
import { WorkshopLinks } from '@/components/chrome/WorkshopLinks';

export const WorkshopFallback = (props: ComponentProps<typeof WorkshopLinks>) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      data-testid="sidebar-workshop-fallback"
      className="mt-4 border-t border-rule pt-2"
    >
      <SectionLabel
        size={12}
        tone="ink3"
        data-testid="sidebar-workshop-fallback-label"
        className="px-5 pb-1 pt-2"
      >
        {t('sidebar.workshop')}
      </SectionLabel>
      <WorkshopLinks {...props} />
    </div>
  );
};
