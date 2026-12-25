import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Space } from '@/core/database/schema';
import { TabHeader } from '@/features/settings';
import { TypographyH2, TypographyP } from '@dopamindlabs/writer-ui/typography';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { DeleteSpaceDialog } from './DeleteSpaceDialog';

export const DangerTab = ({ space }: { space: Space }) => {
  const { t } = useTranslation('screens');
  const [open, setOpen] = useState(false);

  return (
    <section data-testid="space-settings-tab-danger">
      <TabHeader
        titleKey="settings.space.danger.title"
        subtitleKey="settings.space.danger.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />

      <div className="border border-rule p-6">
        <TypographyH2>{t('settings.space.danger.deleteCardTitle')}</TypographyH2>
        <TypographyP variant="caption" className="mt-2 max-w-[480px]">
          {t('settings.space.danger.deleteCardBody')}
        </TypographyP>
        <Button
          data-testid="space-settings-danger-delete-trigger"
          kind="dangerous"
          size="sm"
          onClick={() => { setOpen(true); }}
          className="mt-5"
        >
          <Icon icon="delete" />
          {t('settings.space.danger.deleteButton')}
        </Button>
      </div>

      <DeleteSpaceDialog space={space} open={open} onOpenChange={setOpen} />
    </section>
  );
};
