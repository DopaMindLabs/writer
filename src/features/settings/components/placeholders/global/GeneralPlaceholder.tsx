import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { formatChord } from '@dopamindlabs/writer-ui/formatChord';
import { PlaceholderChips, PlaceholderToggle } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const GeneralPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.general.title"
        subtitleKey="settings.general.subtitle"
      />
      <SettingRow
        label={t('settings.general.compactDensityLabel')}
        hint={t('settings.general.compactDensityHint')}
      >
        <PlaceholderToggle />
      </SettingRow>
      <SettingRow
        label={t('settings.general.reduceMotionLabel')}
        hint={t('settings.general.reduceMotionHint')}
      >
        <PlaceholderToggle />
      </SettingRow>
      <SettingRow
        label={t('settings.general.keyboardHintsLabel')}
        hint={t('settings.general.keyboardHintsHint', { modifier: formatChord('mod') })}
      >
        <PlaceholderToggle on />
      </SettingRow>
      <SettingRow
        label={t('settings.general.startupLabel')}
        hint={t('settings.general.startupHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.general.startupOptions.lastView'),
            t('settings.general.startupOptions.home'),
            t('settings.general.startupOptions.brainSpace'),
          ]}
          active={0}
        />
      </SettingRow>
    </section>
  );
};
