import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderToggle } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const AnnotationPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.annotation.title"
        subtitleKey="settings.annotation.subtitle"
      />
      <SettingRow
        label={t('settings.annotation.showMarginLabel')}
        hint={t('settings.annotation.showMarginHint')}
      >
        <PlaceholderToggle on />
      </SettingRow>
      <SettingRow
        label={t('settings.annotation.showInlineLabel')}
        hint={t('settings.annotation.showInlineHint')}
      >
        <PlaceholderToggle on />
      </SettingRow>
      <SettingRow
        label={t('settings.annotation.exportLabel')}
        hint={t('settings.annotation.exportHint')}
      >
        <PlaceholderToggle />
      </SettingRow>
    </section>
  );
};
