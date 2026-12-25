import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderChips } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const CitationsPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.citations.title"
        subtitleKey="settings.citations.subtitle"
      />
      <SettingRow
        label={t('settings.citations.styleLabel')}
        hint={t('settings.citations.styleHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.citations.options.chicago'),
            t('settings.citations.options.apa'),
            t('settings.citations.options.mla'),
            t('settings.citations.options.ieee'),
          ]}
          active={0}
        />
      </SettingRow>
    </section>
  );
};
