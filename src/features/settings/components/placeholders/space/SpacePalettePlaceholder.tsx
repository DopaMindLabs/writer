import { useTranslation } from 'react-i18next';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderSwatchRow } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

const PALETTE_ITEMS: [string, string][] = [
  ['evidence', '#fff3a8'],
  ['revise', '#ffd6e0'],
  ['reference', '#cfe3fa'],
  ['quote', '#d6ebcf'],
  ['loose', '#e8e8e8'],
];

export const SpacePalettePlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.space.palette.title"
        subtitleKey="settings.space.palette.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />
      <div className="flex flex-col gap-2">
        {PALETTE_ITEMS.map(([key, c]) => (
          <PlaceholderSwatchRow
            key={key}
            name={t(`settings.space.palette.items.${key}`)}
            color={c}
            rename={t('settings.space.palette.rename')}
            tune={t('settings.space.palette.tune')}
          />
        ))}
      </div>
    </section>
  );
};
